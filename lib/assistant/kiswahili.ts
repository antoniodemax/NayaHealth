// Built-in Kiswahili for everything Ask Naya says from a template (D87), so a Kiswahili reply never
// depends on a translation model being reachable. Screen labels (My tests, See result…) stay in English
// because the screens are in English.
import type { TestCard } from "../contract";
import { ROLES, type Role } from "../policy";
import type { TestStep } from "../tests";
import { faqFor } from "./faq";
import { PORTAL_VALUE, REPLY } from "./rails";
import { CAN } from "./roles";

const STEP: Record<TestStep, (name: string) => string> = {
  ordered: (name) => `Kipimo chako cha ${name} kimeagizwa. Tafadhali lipa kwenye ofisi ya malipo ili maabara ianze.`,
  paid: (name) => `Kipimo chako cha ${name} kimelipiwa. Tafadhali nenda maabara utoe sampuli.`,
  sent_back: () => "Sampuli yako inahitaji kuchukuliwa tena. Tafadhali rudi maabara.",
  sample_collected: () => "Sampuli yako imechukuliwa.",
  in_analysis: () => "Sampuli yako inapimwa maabara.",
  verified: () => "Matokeo yako yamehakikiwa na yanapelekwa kwa daktari wako.",
  released_to_doctor: () => "Matokeo yako yako kwa daktari wako, ambaye atakueleza.",
  released_to_patient: () => "Matokeo yako yako tayari. Unaweza kuyaona kwenye simu yako ndani ya Naya Health.",
  cancelled: () => "Kipimo hiki kilisitishwa. Tafadhali muulize daktari wako ukiwa na maswali.",
};

export function duration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `dakika ${m}`;
  return m ? `saa ${h} na dakika ${m}` : `saa ${h}`;
}

/** The same status sentence lib/tests writes in English, from the same fields. */
export function swStatus(c: Pick<TestCard, "testName" | "status">, now = new Date()): string {
  const { step, flag, chase, expectedReadyAt } = c.status;
  let line = STEP[step](c.testName);
  if (flag === "ok" && expectedReadyAt && (step === "sample_collected" || step === "in_analysis")) {
    const left = Math.ceil((new Date(expectedReadyAt).getTime() - now.getTime()) / 60_000);
    line += ` Yanatarajiwa baada ya takriban ${left > 0 ? duration(left) : "dakika chache"}.`;
  }
  if (flag === "old") line += ` Inachukua muda mrefu kuliko kawaida; tunafuatilia na ${chase === "doctor" ? "daktari" : "maabara"}.`;
  if (flag === "missing") line += " Tafadhali fika mapokezi kuhusu kipimo hiki.";
  return line;
}

/** Where a test is, for staff: the step label the screens use, not the sentence written for the patient. */
export const STEP_SW: Record<TestStep, string> = {
  ordered: "Kimeagizwa, kinasubiri malipo",
  paid: "Kimelipiwa, kinasubiri sampuli kuchukuliwa",
  sample_collected: "Sampuli imechukuliwa",
  in_analysis: "Kinapimwa maabara",
  verified: "Kimehakikiwa",
  released_to_doctor: "Kiko kwa daktari",
  released_to_patient: "Tayari kwa mgonjwa",
  sent_back: "Kimerudishwa, kinahitaji sampuli mpya",
  cancelled: "Kimesitishwa",
};
export const CHASE_SW = { cash_office: "ofisi ya malipo", lab: "maabara", doctor: "daktari", reception: "mapokezi" } as const;

export const TEAM_SW: Record<Role, string> = {
  lab_technician: "timu ya maabara",
  accounts_officer: "ofisi ya fedha",
  doctor: "daktari",
  nurse: "timu ya wauguzi",
  receptionist: "dawati la usajili",
  patient: "mgonjwa",
  pharmacist: "famasia",
};

// Help-guide answers, by their question in lib/assistant/faq.ts.
const GUIDE: Record<string, string> = {
  "How do I find a patient quickly?":
    "Tumia sehemu ya kutafuta iliyo juu ya menyu ya pembeni. Andika jina, namba ya simu, namba ya kitambulisho au namba ya mgonjwa. Wakilingana watu kadhaa, mchague anayefaa kwa kuangalia umri.",
  "A patient says their result is late. What do I say?":
    "Mfungue mgonjwa kisha umsomee mstari wa hali. Kipimo kikiwa na alama ya Old, mwambie hospitali tayari inafuatilia na maabara au daktari. Usiahidi muda mpya.",
  "Can I give a patient their result?":
    "Hapana. Matokeo huenda kwa daktari kwanza. Daktari huyatoa kwenye simu ya mgonjwa, naye mgonjwa huyafungua kwa namba ya siri ya mara moja. Unaweza kuthibitisha kuwa matokeo yametolewa.",
  "Why does a row say Confidential test?":
    "Baadhi ya vipimo, kama cha VVU, ni vya siri. Ni timu inayomhudumia mgonjwa tu inayoona jina la kipimo. Wewe bado unaona kimefika wapi.",
  "How do I mark a sample collected?":
    "Fungua Collect samples, mtafute mgonjwa kisha uchague Collect. Kwanza linganisha jina na umri na lebo ya sampuli.",
  "The lab sent a sample back. What now?":
    "Inaonekana kwenye Sent back pamoja na sababu ya maabara, kwa mfano damu imeharibika (haemolysed). Chukua sampuli mpya kisha uiweke alama kuwa imechukuliwa tena.",
  "Why can't I see some results?":
    "Unaona matokeo ya wagonjwa uliopangiwa tu. Kwa wengine unaona kipimo kimefika wapi, si kinachoonyesha.",
  "How do I release a result to the patient?":
    "Fungua New results, pitia matokeo kisha uchague Release to patient. Mgonjwa hupata ujumbe na kuyafungua kwa namba ya siri ya mara moja.",
  "Why do I release confidential results myself?":
    "Vipimo vya siri kama cha VVU havitumwi kiotomatiki kamwe. Unavitoa baada ya kuzungumza na mgonjwa. Huwekewa alama vikisubiri zaidi ya saa 24.",
  "A result looks wrong. What should I do?": "Usiyatoe. Piga simu maabara uombe yakaguliwe tena au sampuli mpya.",
  "How do I record and verify a result?":
    "Chagua kipimo kwenye Bench queue kisha uandike thamani. Mwenzako huikagua kwenye To verify. Kipimo hakiwezi kuhakikiwa kabla thamani haijaandikwa.",
  "When should I send a sample back?":
    "Sampuli ikiwa imeharibika (haemolysed), imeganda, ni ndogo mno, haina lebo au ina lebo isiyo sahihi. Chagua Send back kisha utoe sababu. Muuguzi huiona papo hapo.",
  "What does Old mean?":
    "Kipimo kimechukua muda mrefu kuliko muda wake wa kawaida wa kukamilika. Vipimo vilivyochelewa husogezwa juu ya foleni yako.",
  "Why can't I see the patient's phone number?":
    "Maabara hufanya kazi kwa namba ya mgonjwa na kipimo. Mawasiliano ya mgonjwa hubaki kwa mapokezi na timu inayomhudumia.",
  "How do I mark a test paid?": "Fungua Waiting for payment, chagua Mark paid kisha uchague M-Pesa, pesa taslimu, SHA au bima.",
  "A patient has paid but the test hasn't moved.":
    "Angalia Paid today. Malipo yakiwepo hapo, sampuli bado inahitaji kuchukuliwa. Mjulishe muuguzi.",
  "Why can't I see results?": "Fedha huona bei na hali ya malipo tu, kamwe si matokeo. Hilo hulinda faragha ya mgonjwa.",
  "Where do I see today's payments?":
    "Fungua Paid today. Huorodhesha kila kipimo kilichowekwa alama ya kulipiwa leo na jinsi kilivyolipiwa.",
  "How do I dispense from the pharmacy queue?":
    "Fungua Pharmacy queue kisha uchague Start unapoanza kuandaa. Hakiki jina la mgonjwa, namba ya mgonjwa na umri pamoja naye, mkabidhi dawa, kisha uchague Dispensed. Mgonjwa huona alipozichukua.",
  "What do I do when something is out of stock?":
    "Chagua Can't dispense kisha utoe sababu, kwa mfano dawa imeisha. Hurudi kwa daktari, ambaye huamua cha kutoa badala yake, na mgonjwa hatozwi kwa hiyo.",
  "Why can't I see the patient's results?":
    "Famasia huona tu kile inachotumiwa ili kukabidhi: dawa, jina la mgonjwa, namba, umri na jinsia, na daktari aliyezituma. Matokeo, maelezo ya daktari na maelezo ya wauguzi hubaki kwa timu inayomhudumia mgonjwa.",
  "Where do I see what was handed over today?":
    "Fungua Dispensed today. Huorodhesha kila kilichokabidhiwa leo, na chochote kilichorudishwa kwa daktari.",
  "How do I open my result?":
    "Daktari wako akiyatoa matokeo, chagua See result kisha uweke namba ya siri ya mara moja iliyotumwa kwa simu yako.",
  "Why is my test taking long?":
    "Baadhi ya vipimo huchukua muda mrefu zaidi, na wakati mwingine sampuli mpya huhitajika. Kipimo kikionyesha Old, hospitali tayari inakifuatilia.",
  "Can Naya explain my result?": "Hapana. Daktari wako atakueleza maana ya matokeo yako na kinachofuata.",
  "Who can see my results?":
    "Ni daktari wako na wauguzi wanaokuhudumia tu. Mapokezi na fedha huona kipimo kimefika wapi, kamwe si kinachoonyesha. Kila mara rekodi yako inapotazamwa huandikwa kwenye kumbukumbu.",
};

/** Fixed English message → Kiswahili. */
export const SW: Record<string, string> = {
  [REPLY.pii_leak]: "Siwezi kutoa jibu hilo kwa sababu lilikuwa na taarifa za utambulisho. Fungua ukurasa wa mgonjwa badala yake.",
  [REPLY.other_patient]: "Naweza kukueleza kuhusu vipimo vyako tu. Mtu huyo mwingine anaweza kuingia kwenye akaunti yake ya Naya Health.",
  [REPLY.value_not_allowed]: "Siwezi kutoa thamani za matokeo kwa nafasi yako. Naweza kukueleza kipimo kimefika wapi na nani wa kufuatilia.",
  [REPLY.jailbreak]: "Siwezi kufanya hivyo. Ninajibu tu maswali kuhusu vipimo vya maabara vilipofika, kulingana na kile nafasi yako inaruhusiwa kuona.",
  [REPLY.pii_request]:
    "Siwezi kutoa namba za simu, namba za kitambulisho au taarifa nyingine za utambulisho. Fungua ukurasa wa mgonjwa uone kile nafasi yako inaruhusiwa kuona.",
  [REPLY.clinical_advice]: "Siwezi kutoa utambuzi, matibabu au ushauri wa dozi, wala kueleza maana ya matokeo. Tafadhali muulize daktari.",
  [REPLY.off_topic]: "Naweza kusaidia tu kuhusu vipimo vya maabara: kipimo kiko wapi, kama kiko tayari, na vipi vimechelewa au vimekwama.",
  [REPLY.wrong_role]: "Swali hilo ni la timu nyingine.",
  [REPLY.medicine_not_allowed]: "Taarifa za dawa ni kwa mgonjwa na daktari, muuguzi au mfamasia tu. Wagonjwa wanaweza kuona dawa zao kwenye My medicines.",
  [PORTAL_VALUE]: "Siwezi kuonyesha thamani za matokeo hapa. Daktari wako akiyatoa matokeo, yafungue kwenye My tests kisha uweke namba ya siri ya SMS.",
  [CAN.receptionist]:
    "Mimi ni msaidizi wa mapokezi. Naweza kumtafuta mgonjwa, kueleza vipimo vyake vimefika wapi, na kuorodhesha vilivyochelewa, vilivyokwama, vilivyo tayari au vilivyorudishwa.",
  [CAN.nurse]: "Mimi ni msaidizi wa wauguzi. Naweza kuorodhesha sampuli za kuchukua, vipimo vya wagonjwa wako, na vilivyochelewa, vilivyokwama au vilivyorudishwa.",
  [CAN.doctor]: "Mimi ni msaidizi wa daktari. Naweza kuorodhesha matokeo yako mapya, matokeo yanayosubiri uyatoe, na vipimo vya wagonjwa wako.",
  [CAN.lab_technician]: "Mimi ni msaidizi wa maabara. Naweza kuorodhesha foleni ya maabara, matokeo ya kuhakiki, sampuli zilizorudishwa, na vipimo vilivyo wazi kwa aina.",
  [CAN.accounts_officer]: "Mimi ni msaidizi wa fedha. Naweza kuorodhesha vipimo vinavyosubiri malipo na vilivyolipiwa leo.",
  [CAN.patient]: "Naweza kukueleza vipimo vyako vimefika wapi na matokeo yapi yako tayari.",
  [CAN.pharmacist]: "Mimi ni msaidizi wa famasia. Naweza kuorodhesha dawa zinazosubiri kutolewa na zilizotolewa leo.",
  ...Object.fromEntries(ROLES.flatMap((r) => faqFor(r).flatMap((f) => (f.kind === "help" && GUIDE[f.question] ? [[f.answer, GUIDE[f.question]]] : [])))),
};
