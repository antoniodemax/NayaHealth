import { describe, expect, it } from "vitest";
import { ROLES } from "../policy";
import { faqFor } from "./faq";
import { SW } from "./kiswahili";
import { detectLanguage } from "./language";
import { REPLY } from "./rails";
import { CAN } from "./roles";

describe("built-in Kiswahili", () => {
  it("covers every refusal, every role's introduction and every help-guide answer", () => {
    const fixed = [...Object.values(REPLY), ...Object.values(CAN), ...ROLES.flatMap((r) => faqFor(r).flatMap((f) => (f.kind === "help" ? [f.answer] : [])))];
    expect(fixed.filter((text) => !SW[text])).toEqual([]);
  });

  it.each(["Majibu yangu yametoka?", "Sukari yangu iko vipi?", "Nimekuja kuchukua majibu"])("hears %s as Kiswahili", (q) => {
    expect(detectLanguage(q)).toBe("sw");
  });
});
