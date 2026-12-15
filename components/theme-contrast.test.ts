import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Reads the real token block, so a palette edit that drops below WCAG AA fails here rather than in review.
const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const tokens = new Map([...css.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));

type Theme = "light" | "dark";

function resolve(name: string, theme: Theme): string {
  let v = tokens.get(name);
  if (!v) throw new Error(`unknown token --${name}`);
  const ld = v.match(/^light-dark\((.+),\s*(.+)\)$/);
  if (ld) v = (theme === "light" ? ld[1] : ld[2]).trim();
  const ref = v.match(/^var\(--([\w-]+)\)$/);
  return ref ? resolve(ref[1], theme) : v;
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

function luminance(hex: string) {
  const [r, g, b] = rgb(hex).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function hue(hex: string) {
  const [r, g, b] = rgb(hex);
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}

const TEXT_PAIRS = [
  ["ink", "surface"], ["ink", "surface-raised"], ["muted", "surface"], ["muted", "surface-raised"], ["muted", "surface-sunken"],
  ["accent", "surface"], ["accent", "surface-raised"], ["accent", "accent-soft"], ["accent-ink", "accent"], ["accent-ink", "accent-strong"],
  ["old", "old-soft"], ["missing", "missing-soft"], ["sentback", "sentback-soft"], ["ok", "ok-soft"],
];

describe.each(["light", "dark"] as const)("%s theme", (theme) => {
  it.each(TEXT_PAIRS)("%s on %s is at least 4.5:1", (fg, bg) => {
    expect(contrast(resolve(fg, theme), resolve(bg, theme))).toBeGreaterThanOrEqual(4.5);
  });
});

it("white text on the deep brand band is at least 7:1", () => {
  expect(contrast("#ffffff", resolve("brand-deep", "light"))).toBeGreaterThanOrEqual(7);
});

it("the brand is teal-blue", () => {
  const h = hue(resolve("brand", "light"));
  expect(h).toBeGreaterThanOrEqual(175);
  expect(h).toBeLessThanOrEqual(200);
});

it("sent back is red, well away from the brand", () => {
  const h = hue(resolve("sentback", "light"));
  expect(h >= 340 || h <= 15).toBe(true);
});

it.each(["surface", "surface-raised"])("the deep brand band stands apart from %s in dark", (bg) => {
  expect(contrast(resolve("brand-deep", "dark"), resolve(bg, "dark"))).toBeGreaterThanOrEqual(1.3);
});

it("nothing puts white text on the accent, which is pale in dark", () => {
  const files = execSync("grep -rlE 'bg-accent [^\"`]*text-white|text-white [^\"`]*bg-accent( |\"|`)' app components || true", { encoding: "utf8" });
  expect(files.trim()).toBe("");
});

// The landing page's second colour: fills only (a button, pills, icon tiles), always under white.
it("the vital red is red and carries white text", () => {
  const vital = resolve("vital", "light");
  const h = hue(vital);
  expect(h >= 345 || h <= 10).toBe(true);
  expect(contrast("#ffffff", vital)).toBeGreaterThanOrEqual(4.5);
  expect(contrast("#ffffff", resolve("vital-strong", "light"))).toBeGreaterThanOrEqual(4.5);
});
