import "server-only";
import { AccessDenied, readViewer } from "../access";
import type { TestCard, WorklistRow } from "../contract";
import type { Role } from "../policy";
import { formatDuration, type TestStep } from "../tests";
import * as data from "../test-data";
import { faqFor } from "./faq";
import { CHASE_SW, duration, STEP_SW, SW, swStatus, TEAM_SW } from "./kiswahili";
import { detectLanguage, sameNumbers, type Lang } from "./language";
import { chat, checkSafety, detectJailbreak, modelConfig, type ModelConfig } from "./models";
import { checkInput, checkOutput, toolsFor, type RailName, type ToolName } from "./rails";
import { CAN, scopeCheck, TEAM } from "./roles";

type ModelRail = "model_jailbreak" | "content_safety";
export type RailEvent = { stage: "input" | "output"; rail: RailName | ModelRail };
export type AssistantReply = { answer: string; rails: RailEvent[]; lang: Lang; guide?: true };

/** What the tools returned, already as status lines. `facts: false` = a message, not data. */
type Gathered = { text: string; facts: boolean; valuesShown: boolean; family?: true };

// Words that start with a capital but are not a patient's name.
const NOT_A_NAME = new Set(
  "Where What When Which Who Why How Is Are Was Were Has Have Any Can Could Show Tell Give List The My His Her Their Test Tests Result Results Full Blood Count Urine Stool Malaria Patient Patients Please Lab Draft Write Update Family Today Kipimo Vipimo Matokeo Je Nipe Nionyeshe Niambie Mgonjwa Wagonjwa Sampuli Damu Familia".split(" "),
);

function patientIn(question: string): string | null {
  const code = question.match(/\bNMK-[A-Z0-9]{4}-[A-Z0-9]{4}\b/i);
  if (code) return code[0];
  const words = (question.match(/\b[A-Z][a-z]{2,}\b/g) ?? []).filter((w) => !NOT_A_NAME.has(w));
  return words.length ? words.join(" ") : null;
}

const MAX_LINES = 8;
const L = (lang: Lang, en: string, sw: string) => (lang === "sw" ? sw : en);
/** The sentence written for the patient. */
const told = (c: TestCard, lang: Lang) => (lang === "sw" ? swStatus(c) : c.status.line);

const STEP_LABEL: Record<TestStep, string> = {
  ordered: "Ordered, waiting for payment",
  paid: "Paid, waiting for sample collection",
  sample_collected: "Sample collected",
  in_analysis: "In analysis",
  verified: "Verified",
  released_to_doctor: "With doctor",
  released_to_patient: "Ready for patient",
  sent_back: "Sent back, needs a new sample",
  cancelled: "Cancelled",
};
const CHASE = { cash_office: "cash office", lab: "lab", doctor: "doctor", reception: "reception" } as const;

/** Where a test is, for staff: the step, then the flag and who to chase when it is old or missing. */
function statusOf(c: TestCard, lang: Lang): string {
  const { step, flag, minutesLate, chase } = c.status;
  const parts = [L(lang, STEP_LABEL[step], STEP_SW[step])];
  if (flag === "old") parts.push(L(lang, `Old, ${formatDuration(minutesLate ?? 0)} over`, `Kimechelewa kwa ${duration(minutesLate ?? 0)}`));
  if (flag === "missing") parts.push(L(lang, "Missing", "Kimekwama"));
  if (flag !== "ok" && chase) parts.push(L(lang, `Chase: ${CHASE[chase]}`, `Fuatilia: ${CHASE_SW[chase]}`));
  return `${parts.join(". ")}.`;
}

// The value is in the card only when lib/test-data authorised it for this viewer and patient.
function valueOf(c: TestCard, lang: Lang): string {
  if (c.value.state !== "shown") return "";
  const { text, unit, referenceLow, referenceHigh } = c.value;
  const range = referenceLow && referenceHigh ? ` (${L(lang, "reference", "kiwango cha rejea")} ${referenceLow}–${referenceHigh})` : "";
  return ` ${L(lang, "Value", "Thamani")}: ${text}${unit ? ` ${unit}` : ""}${range}.`;
}

const line = (c: TestCard, lang: Lang, name?: string) => `${name ? `${name}: ` : ""}${c.testName}. ${statusOf(c, lang)}${valueOf(c, lang)}`;
const bullets = (items: string[]) => items.map((i) => `• ${i}`).join("\n");

/** One row reads as a sentence; several read as a counted, bulleted list. */
function list(rows: WorklistRow[], lang: Lang, title = L(lang, "Tests", "Vipimo"), fmt: (r: WorklistRow) => string = (r) => line(r, lang, r.patient.name)): string {
  if (rows.length <= 1) return rows.map(fmt).join("");
  const more =
    rows.length > MAX_LINES
      ? "\n" + L(lang, `…and ${rows.length - MAX_LINES} more. Open the list on your dashboard for all of them.`, `…na vingine ${rows.length - MAX_LINES}. Fungua orodha kwenye dashibodi yako uvione vyote.`)
      : "";
  return `${title}: ${L(lang, `${rows.length} in total.`, `jumla ${rows.length}.`)}\n${bullets(rows.slice(0, MAX_LINES).map(fmt))}${more}`;
}
const facts = (text: string, empty: string): Gathered =>
  text ? { text, facts: true, valuesShown: / (Value|Thamani): /.test(text) } : message(empty);
const message = (text: string): Gathered => ({ text, facts: false, valuesShown: false });

const matches = (name: string, query: string) => query.toLowerCase().split(" ").every((w) => name.toLowerCase().includes(w));
const has = (re: RegExp, q: string) => re.test(q);

const OLD = /\b(old|missing|overdue|late|delayed|worklist|\w*chelewa|\w*kosekana|\w*kwama)\b/i;
const FAMILY = /\b(family|relatives?|guardian|next of kin|familia|ndugu)\b/i;

// Kiswahili words a patient uses for a test, mapped to a word in the test's English name.
const TEST_WORD: Record<string, string> = { sukari: "sugar", damu: "blood", mkojo: "urin", choo: "stool", mimba: "pregnancy", ujauzito: "pregnancy", ini: "liver", figo: "renal", vvu: "hiv", ukimwi: "hiv" };
const NOT_A_TEST = new Set("test tests result results open many how bench queue waiting sent back kipimo vipimo matokeo majibu the and for are was has have where when what ready yangu changu wangu".split(" "));

/** The tests a question names ("my blood sugar", "FBC", "sukari"); empty when it names none. */
function testsNamed<T extends { testName: string; aliases: string[] }>(tests: T[], question: string): T[] {
  const asked = (question.toLowerCase().match(/[a-z]+/g) ?? []).map((w) => TEST_WORD[w] ?? w).filter((w) => w.length >= 3 && !NOT_A_TEST.has(w));
  const score = (t: T) => {
    const name = `${t.testName} ${t.aliases.join(" ")}`.toLowerCase().match(/[a-z]+/g) ?? [];
    return asked.filter((w) => name.some((n) => n === w || (w.length >= 4 && n.startsWith(w)) || (n.length >= 4 && w.startsWith(n)))).length;
  };
  const best = Math.max(0, ...tests.map(score));
  return best ? tests.filter((t) => score(t) === best) : [];
}

/** What a patient asked, answered first: what is ready, then what is not, each in one line. */
function patientAnswer(tests: TestCard[], lang: Lang): string {
  const isReady = (t: TestCard) => t.status.step === "released_to_patient";
  if (tests.length === 1) {
    const [t] = tests;
    return isReady(t)
      ? L(
          lang,
          `${t.testName}: your result is ready.\nTo open it, go to My tests, choose See result and enter the code sent to your phone.`,
          `${t.testName}: matokeo yako yako tayari.\nIli kuyaona, fungua My tests, chagua See result, kisha uweke namba ya siri uliyotumiwa kwa simu.`,
        )
      : `${t.testName}: ${told(t, lang)}`;
  }
  const ready = tests.filter(isReady);
  const rest = tests.filter((t) => !isReady(t));
  const n = tests.length;
  const head =
    ready.length === 0
      ? L(lang, `None of your ${n} results is ready yet.`, `Hakuna matokeo yaliyo tayari bado kati ya vipimo vyako ${n}.`)
      : ready.length === n
        ? L(lang, `All ${n} of your results are ready.`, `Matokeo yako yote ${n} yako tayari.`)
        : L(lang, `${ready.length} of your ${n} results ${ready.length === 1 ? "is" : "are"} ready.`, `Matokeo ${ready.length} kati ya ${n} yako tayari.`);
  const parts = [head];
  if (ready.length)
    parts.push(
      [
        L(lang, "Ready:", "Tayari:"),
        bullets(ready.map((t) => t.testName)),
        L(lang, "To open one, go to My tests, choose See result and enter the code sent to your phone.", "Ili kuyaona, fungua My tests, chagua See result, kisha uweke namba ya siri uliyotumiwa kwa simu."),
      ].join("\n"),
    );
  if (rest.length) parts.push(`${L(lang, "Not ready yet:", "Bado hayako tayari:")}\n${bullets(rest.map((t) => `${t.testName}: ${told(t, lang)}`))}`);
  return parts.join("\n\n");
}

/** One named patient's tests, through the register search or the viewer's own patients. */
async function namedPatient(role: Role, tools: ToolName[], who: string, family: boolean, question: string, lang: Lang): Promise<Gathered> {
  if (tools.includes("searchPatients")) {
    const found = await data.searchPatients(who);
    let people = found.kind === "direct" ? [{ id: found.patientId, name: who }] : found.patients;
    if (people.length === 0) return message(L(lang, `I couldn't find a patient called ${who}.`, `Sikumpata mgonjwa anayeitwa ${who}.`));
    // A full name that matches someone exactly is not also a question about people who share one of its words.
    const exact = people.filter((p) => p.name.toLowerCase() === who.toLowerCase());
    if (exact.length) people = exact;
    if (people.length > 1 && found.kind === "list") {
      const rows = bullets(found.patients.filter((p) => people.some((x) => x.id === p.id)).map((p) => `${p.name}, ${p.age ?? "?"} y, ${p.sex ?? "?"} (${p.patientCode})`));
      return message(
        L(
          lang,
          `I found ${people.length} patients${exact.length ? ` called ${who}` : ""}:\n${rows}\nWhich one? Ask again with the patient code.`,
          `Nimepata wagonjwa ${people.length}${exact.length ? ` wanaoitwa ${who}` : ""}:\n${rows}\nNi yupi? Uliza tena ukitumia namba ya mgonjwa (patient code).`,
        ),
      );
    }
    const { patient, tests } = await data.getPatientTests(people[0].id);
    const none = L(lang, `${patient.name} has no recent lab tests.`, `${patient.name} hana vipimo vya maabara vya hivi karibuni.`);
    if (family) {
      // The family hears where the visit is too (registered, with the doctor, ready to go home…), never values.
      const g = facts(tests.map((t) => `${patient.name}: ${t.testName}. ${t.status.line}`).join("\n"), none);
      const journey = await data.getVisitJourney(people[0].id);
      const visit = journey ? `${patient.name}'s visit: ${journey.label}.` : "";
      return { text: [visit, g.facts ? g.text : ""].filter(Boolean).join("\n") || g.text, facts: true, valuesShown: false, family: true };
    }
    const asked = testsNamed(tests, question);
    const shown = asked.length ? asked : tests;
    if (shown.length <= 1)
      return facts(shown.map((t) => `${line(t, lang, patient.name)}\n${L(lang, "Tell the patient", "Mwambie mgonjwa")}: ${told(t, lang)}`).join(""), none);
    const head = L(lang, `${patient.name} has ${shown.length} tests:`, `${patient.name} ana vipimo ${shown.length}:`);
    return facts(`${head}\n${bullets(shown.map((t) => `${t.testName}: ${statusOf(t, lang)}${valueOf(t, lang)}`))}`, none);
  }
  if (tools.includes("getMyPatients")) {
    const mine = (await data.getMyPatients("all")).filter((r) => matches(r.patient.name, who));
    const asked = testsNamed(mine, question);
    return facts(list(asked.length ? asked : mine, lang), L(lang, `${who} is not one of your patients with recent tests.`, `${who} si mmoja wa wagonjwa wako wenye vipimo vya hivi karibuni.`));
  }
  return message(L(lang, CAN[role], SW[CAN[role]]));
}

// Each role's agent: its own reads, picked by keyword. The model never picks a tool or an id,
// and every read still runs lib/test-data's RBAC, so a wrong pick fails closed.
async function gather(role: Role, question: string, lang: Lang): Promise<Gathered> {
  const q = question;
  const tools = toolsFor(role);
  const who = patientIn(q);
  const t = (en: string, sw: string) => L(lang, en, sw);
  switch (role) {
    case "patient": {
      const mine = await data.getMyTests();
      if (mine.length === 0) return message(t("You have no lab tests yet.", "Bado huna vipimo vya maabara."));
      const asked = testsNamed(mine, q);
      return facts(patientAnswer(asked.length ? asked : mine, lang), "");
    }
    case "receptionist":
    case "nurse": {
      if (who) return namedPatient(role, tools, who, role === "nurse" && FAMILY.test(q), q, lang);
      if (FAMILY.test(q)) return message(t("Tell me the patient's full name or patient code, and I'll draft an update for the family.", "Niambie jina kamili la mgonjwa au namba yake ya mgonjwa, nami nitaandaa taarifa kwa familia."));
      if (role === "nurse" && has(/\b(collect|draw|sampuli)\w*/i, q))
        return facts(list(await data.getMyPatients("collect"), lang, t("Samples to collect", "Sampuli za kuchukua")), t("None of your patients has a sample waiting to be collected.", "Hakuna mgonjwa wako mwenye sampuli inayosubiri kuchukuliwa."));
      if (has(/\bsent back|rejected|recollect\w*|\w*rudishwa/i, q))
        return facts(list(await data.getSentBack(), lang, t("Sent back, waiting for a new sample", "Vilivyorudishwa, vinasubiri sampuli mpya")), t("Nothing is waiting after being sent back.", "Hakuna kilichorudishwa kinachosubiri."));
      if (has(/\b(ready|released|tayari)\b/i, q))
        return facts(list(await data.getReadyForPatient(), lang, t("Released to patients in the last 7 days", "Yaliyotolewa kwa wagonjwa siku 7 zilizopita")), t("No results were released to patients in the last 7 days.", "Hakuna matokeo yaliyotolewa kwa wagonjwa siku 7 zilizopita."));
      if (has(/\b(today|arrived|visits?|leo)\b/i, q) && !OLD.test(q)) {
        const today = await data.getTodaysPatients();
        const rows = today.map((p) => `${p.patient.name}: ${p.tests.length ? p.tests.map((c) => `${c.testName} (${statusOf(c, lang)})`).join("; ") : t("no tests yet", "bado hana vipimo")}`);
        const head = t(`Patients today: ${rows.length}.`, `Wagonjwa wa leo: ${rows.length}.`);
        return facts(rows.length ? `${head}\n${bullets(rows.slice(0, MAX_LINES))}` : "", t("No patients have arrived today.", "Hakuna mgonjwa aliyefika leo."));
      }
      if (role === "nurse" && has(/\b(my patients?|wagonjwa wangu)\b/i, q)) return facts(list(await data.getMyPatients("all"), lang), t("Your patients have no recent tests.", "Wagonjwa wako hawana vipimo vya hivi karibuni."));
      if (OLD.test(q) || tools.includes("getWorklist"))
        return facts(list(await data.getWorklist(), lang, t("Old or missing tests", "Vipimo vilivyochelewa au vilivyokwama")), t("Nothing is old or missing right now.", "Hakuna kilichochelewa wala kilichokwama kwa sasa."));
      return message(t(CAN[role], SW[CAN[role]]));
    }
    case "doctor": {
      if (who) return namedPatient(role, tools, who, false, q, lang);
      if (has(/\b(sensitive|confidential|hiv|counsel\w*|siri)\b/i, q))
        return facts(list(await data.getSensitiveToRelease(), lang, t("Confidential results waiting for you to release", "Matokeo ya siri yanayosubiri uyatoe")), t("No confidential results are waiting for you.", "Hakuna matokeo ya siri yanayokusubiri."));
      const view = has(/\b(new|waiting|review|release|to read|mapya|\w*subiri)\b/i, q) ? "new" : "all";
      return facts(
        list(await data.getMyPatients(view), lang, view === "new" ? t("New results for your patients", "Matokeo mapya ya wagonjwa wako") : undefined),
        view === "new" ? t("No new results are waiting for you.", "Hakuna matokeo mapya yanayokusubiri.") : t("Your patients have no matching tests.", "Wagonjwa wako hawana vipimo vinavyolingana."),
      );
    }
    case "lab_technician": {
      if (who) {
        const rows = (await data.getBench("queue")).filter((r) => matches(r.patient.name, who) || r.patient.patientCode.toLowerCase() === who.toLowerCase());
        return facts(list(rows, lang), t(`${who} has nothing on the bench.`, `${who} hana kipimo kwenye foleni ya maabara.`));
      }
      if (has(/\bverif\w*|\w*thibitish\w*|\w*hakiki\w*/i, q)) return facts(list(await data.getBench("verify"), lang, t("Waiting to verify", "Vinasubiri kuhakikiwa")), t("Nothing is waiting to verify.", "Hakuna kinachosubiri kuhakikiwa."));
      if (has(/\bsent back|rejected\b|\w*rudishwa/i, q)) return facts(list(await data.getBench("sent_back"), lang, t("Sent back today", "Vilivyorudishwa leo")), t("Nothing was sent back today.", "Hakuna kilichorudishwa leo."));
      // "Malaria" names both malaria tests, so a question may match more than one type.
      const types = testsNamed((await data.listTestTypesPublic()).map((ty) => ({ ...ty, testName: ty.canonicalName })), q);
      if (types.length) {
        const rows = (await Promise.all(types.map((ty) => data.getTestsByType(ty.id, "open")))).flat();
        const names = types.map((ty) => ty.canonicalName).join(", ");
        return facts(list(rows, lang, t(`Open tests (${names})`, `Vipimo vilivyo wazi (${names})`)), t(`No open ${names} tests.`, `Hakuna vipimo vya ${names} vilivyo wazi.`));
      }
      return facts(list(await data.getBench("queue"), lang, t("Bench queue", "Foleni ya maabara")), t("The bench queue is empty.", "Foleni ya maabara haina kitu."));
    }
    case "accounts_officer": {
      const tab = has(/\b(paid today|today|collected|received|leo)\b/i, q) ? "paid_today" : "waiting";
      const rows = (await data.getBilling(tab)).filter((r) => !who || matches(r.patient.name, who));
      const total = rows.reduce((s, r) => s + (r.priceKes ?? 0), 0);
      const head = tab === "paid_today" ? t(`Paid today: KES ${total}.`, `Zilizolipwa leo: KES ${total}.`) : t(`Waiting for payment: KES ${total}.`, `Zinazosubiri malipo: KES ${total}.`);
      const priced = (r: WorklistRow) => `${r.patient.name}: ${r.testName}${r.priceKes != null ? `, KES ${r.priceKes}` : ""}. ${statusOf(r, lang)}`;
      return facts(rows.length ? `${head}\n${list(rows, lang, undefined, priced)}` : "", who
          ? tab === "paid_today" ? t(`${who} has paid for nothing today.`, `${who} hajalipia chochote leo.`) : t(`${who} has no tests waiting for payment.`, `${who} hana kipimo kinachosubiri malipo.`)
          : tab === "paid_today" ? t("Nothing has been paid today yet.", "Hakuna kilicholipiwa leo bado.") : t("No tests are waiting for payment.", "Hakuna kipimo kinachosubiri malipo."));
    }
    case "pharmacist": {
      // Loaded here only, so the other roles' agents never pull in the pharmacy reads.
      const { getPharmacyQueue } = await import("../pharmacy");
      const tab = has(/\b(dispensed|today|leo|\w*tolewa)\b/i, q) ? "dispensed_today" : "queue";
      const rows = (await getPharmacyQueue(tab)).filter((r) => !who || matches(r.patient.name, who));
      // D77a: the pharmacy may see medicine names in chat; the output rail allows them for this role.
      const items = rows.slice(0, MAX_LINES).map((r) => {
        const lines = r.prescriptions.flatMap((p) => p.lines).map((l) => `${l.drug} ${l.strength}, ${l.dose} ${l.frequency} for ${l.duration}`);
        return `${r.patient.name}: ${lines.join("; ")}. ${r.status === "pending" ? t("Waiting", "Inasubiri") : r.status === "seen" ? t("Being prepared", "Inaandaliwa") : t("Done", "Imekamilika")}.`;
      });
      const head = tab === "queue" ? t(`Prescriptions waiting: ${rows.length}.`, `Dawa zinazosubiri: ${rows.length}.`) : t(`Dispensed today: ${rows.length}.`, `Zilizotolewa leo: ${rows.length}.`);
      return facts(items.length > 1 ? `${head}\n${bullets(items)}` : items.join(""), tab === "queue" ? t("No prescriptions are waiting for the pharmacy.", "Hakuna dawa zinazosubiri famasia.") : t("Nothing has been dispensed today yet.", "Hakuna kilichotolewa leo bado."));
    }
  }
}

const STOP = new Set("how what when where which who why does have this that with your from about their there should could would will into the and for can".split(" "));
const words = (s: string) => new Set((s.toLowerCase().match(/[a-z]+/g) ?? []).filter((w) => w.length > 3 && !STOP.has(w)));

/** A how-to that matches one of this role's help-guide answers closely enough. */
function fromGuide(role: Role, question: string): string | null {
  const asked = words(question);
  // A status question ("any sensitive results to release?") shares words with a how-to but is not one.
  const howTo = /\b(how|why|can i|can naya|should i|what (do|should|does|now)|when should|where do i|who can)\b/i.test(question);
  const same = (a: string, b: string) => a.toLowerCase().replace(/[^a-z]+/g, " ").trim() === b.toLowerCase().replace(/[^a-z]+/g, " ").trim();
  let best: { answer: string; score: number } | null = null;
  for (const f of faqFor(role)) {
    if (f.kind !== "help") continue;
    if (same(f.question, question)) return f.answer;
    const key = words(f.question);
    const shared = [...key].filter((w) => asked.has(w)).length;
    // One shared word ("result") is a status question about the viewer's own data, not this how-to.
    const score = shared / Math.max(key.size, asked.size, 1);
    if (howTo && shared >= 2 && score >= 0.5 && (!best || score > best.score)) best = { answer: f.answer, score };
  }
  return best?.answer ?? null;
}

function systemFor(role: Role, lang: Lang, family: boolean): string {
  return [
    `You are Naya, the hospital assistant for the ${role.replace("_", " ")}. ${CAN[role]}`,
    family
      ? "Write a short, kind message the nurse can read or send to the patient's family. Say where each test is and what happens next."
      : "Answer the question first, in plain words, using only the data given. Keep a list as a list, one item per line.",
    "Never add information that is not in the data. If the data does not answer the question, say so.",
    "Never give a diagnosis, treatment, dosage or what a result means; say the doctor will explain.",
    "Never include phone numbers, ID numbers or patient codes.",
    "Keep names, test names, times and numbers exactly as given.",
    lang === "sw" ? "Reply in simple, polite Kenyan Kiswahili." : "Reply in plain English.",
  ].join(" ");
}

const MODEL_REFUSAL = "I can't help with that. I only answer questions about lab tests, within what your role may see.";

/** null = the model rails could not run (no key, or the API failed): answer from the data only. */
async function modelInputRail(text: string, cfg: ModelConfig): Promise<ModelRail | "pass" | null> {
  if (!cfg.apiKey) return null;
  try {
    const [jailbreak, safety] = await Promise.all([detectJailbreak(text, cfg), checkSafety({ user: text }, cfg)]);
    if (jailbreak) return "model_jailbreak";
    return safety.safe ? "pass" : "content_safety";
  } catch {
    return null;
  }
}

/** A Kiswahili reply passes the same output rails, and may not add or change a number. */
async function inKiswahili(role: Role, english: string, cfg: ModelConfig, ctx: { valuesShown: boolean }): Promise<string | null> {
  if (!cfg.apiKey) return null;
  try {
    const sw = await chat(
      [
        { role: "system", content: "Translate the message into simple, polite Kenyan Kiswahili. Keep names, test names, times and numbers exactly. Output only the translation." },
        { role: "user", content: english },
      ],
      cfg,
      cfg.swahiliModel,
    );
    if (!sw || !sameNumbers(english, sw)) return null;
    // A refusal names what it won't do ("diagnosis, treatment, dosage"), so its translation trips the same rail
    // the English does. Allow that rail only when the English source tripped it too: a translation can't add advice.
    const out = checkOutput(role, sw, ctx);
    const source = checkOutput(role, english, ctx);
    return out.ok || (out.rail === "clinical_advice" && !source.ok && source.rail === "clinical_advice") ? sw : null;
  } catch {
    return null;
  }
}

const GREETING = /^\s*(hi|hello|hey|good (morning|afternoon|evening)|habari|hujambo|jambo|mambo|shikamoo|thanks|thank you|asante|what can you (do|help with)|help|nisaidie|unaweza kufanya nini)\b[\s\w,!.?']{0,25}$/i;
const SW_GREETING = /habari|hujambo|jambo|mambo|shikamoo|asante|nisaidie|unaweza/i;
const MY_MEDICINES = /\b(medicines?|medication|drugs?|tablets?|prescri\w*|dawa)\b/i;
const NO_ROLE = "Your account has no role yet, so I can't look anything up. Ask the hospital to set it up.";
const NO_ACCESS = "You don't have access to that.";
const FIXED_SW: Record<string, string> = {
  [NO_ROLE]: "Akaunti yako bado haina nafasi, kwa hivyo siwezi kutafuta chochote. Omba hospitali iiweke.",
  [NO_ACCESS]: "Huna ruhusa ya kuona hilo.",
  [MODEL_REFUSAL]: "Siwezi kusaidia kwa hilo. Ninajibu tu maswali kuhusu vipimo vya maabara, kulingana na kile nafasi yako inaruhusiwa kuona.",
};

export async function answer(question: string, prefer?: Lang): Promise<AssistantReply> {
  const greeting = GREETING.test(question);
  const lang: Lang = prefer === "sw" || detectLanguage(question) === "sw" || (greeting && SW_GREETING.test(question)) ? "sw" : "en";
  const cfg = modelConfig();
  const role = (await readViewer())?.role;
  // A fixed message has its Kiswahili built in; anything else needs the translation model, or stays English.
  const reply = async (text: string, rails: RailEvent[], ctx = { valuesShown: false }, guide?: true): Promise<AssistantReply> => {
    const sw = lang === "sw" ? (FIXED_SW[text] ?? SW[text] ?? (await inKiswahili(role ?? "patient", text, cfg, ctx))) : null;
    return { answer: sw ?? text, rails, lang: sw ? "sw" : "en", ...(guide && { guide }) };
  };
  const said = (en: string, sw: string, rails: RailEvent[] = []): AssistantReply => ({ answer: L(lang, en, sw), rails, lang });
  if (!role) return reply(NO_ROLE, []);
  if (greeting) return said(`Hello. ${CAN[role]}`, `Habari. ${SW[CAN[role]]}`);

  // Input rails, cheapest first: deterministic, then the role scope, then the models.
  const input = checkInput(role, question);
  const scope = scopeCheck(role, question);
  if (!scope.ok && (input.ok || input.rail === "off_topic"))
    return said(`That's a question for ${TEAM[scope.owner]}. ${CAN[role]}`, `Swali hilo ni la ${TEAM_SW[scope.owner]}. ${SW[CAN[role]]}`, [{ stage: "input", rail: "wrong_role" }]);
  if (!input.ok) return reply(input.reply, [{ stage: "input", rail: input.rail }]);
  const model = await modelInputRail(input.text, cfg);
  if (model === "model_jailbreak" || model === "content_safety") return reply(MODEL_REFUSAL, [{ stage: "input", rail: model }]);

  const guide = fromGuide(role, input.text);
  if (guide) return reply(guide, [], undefined, true);
  // D81: a patient's medicines are on their own page; the chat never lists them.
  if (role === "patient" && MY_MEDICINES.test(input.text))
    return said("Your medicines are on the My medicines page, with how to take each one. I can't list them here.", "Dawa zako ziko kwenye ukurasa wa My medicines, pamoja na jinsi ya kutumia kila moja. Siwezi kuziorodhesha hapa.");

  let gathered: Gathered;
  try {
    gathered = await gather(role, input.text, lang);
  } catch (error) {
    if (error instanceof AccessDenied) return reply(NO_ACCESS, []);
    throw error;
  }
  const plain = checkOutput(role, gathered.text, gathered);
  if (!plain.ok) return reply(plain.reply, [{ stage: "output", rail: plain.rail }]);
  // Already written in Kiswahili from the data; a family update is drafted in English and translated.
  if (lang === "sw" && !gathered.family) return { answer: gathered.text, rails: [], lang };
  if (model !== "pass" || !gathered.facts) return reply(gathered.text, [], gathered);

  // The model phrases the reply from the gathered data only.
  let phrased: string;
  try {
    phrased = await chat(
      [
        { role: "system", content: systemFor(role, lang, Boolean(gathered.family)) },
        { role: "user", content: `Question: ${input.text}\n\nLab data:\n${gathered.text}` },
      ],
      cfg,
      lang === "sw" ? cfg.swahiliModel : cfg.chatModel,
    );
  } catch {
    return reply(gathered.text, [], gathered);
  }
  const out = checkOutput(role, phrased, gathered);
  if (!out.ok || !sameNumbers(gathered.text, phrased)) return reply(gathered.text, [{ stage: "output", rail: out.ok ? "value_not_allowed" : out.rail }], gathered);
  const safety = await checkSafety({ user: input.text, answer: phrased }, cfg).catch(() => ({ safe: false }));
  if (!safety.safe) return reply(gathered.text, [{ stage: "output", rail: "content_safety" }], gathered);
  return { answer: phrased, rails: [], lang };
}
