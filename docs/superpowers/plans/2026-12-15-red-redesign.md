# Red Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn Nimmi red app-wide, rebuild the public landing page to follow the founder's reference layout, and replace the Nimmi logo.

**Architecture:** All colour lives in tokens in `app/globals.css`; changing their values rethemes every dashboard with no call-site edits beyond three renamed classes. The landing page is recomposed from small server components in `app/(public)/_landing/`, reusing `StepTracker`, `FlagBadge`, `MAIN_STEPS`/`STEP_META` and the existing copy constants. Motion is CSS only.

**Tech Stack:** Next.js 16 App Router (Cache Components), React 19, Tailwind 4 (`@theme inline`), lucide-react, vitest, `playwright-cli`.

**Spec:** `docs/superpowers/specs/2026-12-15-red-redesign-design.md`. Reference image: `/home/antonypeter/Downloads/WhatsApp Image 2026-12-15 at 10.43.40.jpeg`.

## Global Constraints

- Work on branch `feature/red-redesign`, never on `main`.
- Read `node_modules/next/dist/docs/` before touching routing or caching. Keep the `Suspense` boundaries around `SignedInRedirect` and `DemoCards` in `app/page.tsx`.
- No new dependencies. No photos. No JS animation.
- No invented numbers, testimonials or people; no new landing claims. Allowed facts: "24/7" (hospital hours, `PRODUCT.md`), "7 steps", "4 of 6 roles can see a value" (the `ACCESS` table: nurse, doctor, lab, patient).
- Do not reuse the reference's name, logo, photos, heart or copy.
- Terms come from `CONTEXT.md`. Interface copy is English only.
- Text contrast ≥ 4.5:1; large text and UI edges ≥ 3:1; light and dark.
- Yellow `#ffcc00` is only a fill with an ink edge or ink text.
- No state by colour alone.
- `prefers-reduced-motion`: the strip and the rotating badge do not move.
- Typeface stays Atkinson Hyperlegible.
- Comment only where the why isn't obvious. Write less code; run `/ponytail-review` on the diff before review.
- `.env*` files are off limits.

## Review Focus

1. **Dark theme on the landing page.** The oxblood hero panel and footer must stay distinct from the dark page background, and text on them must pass contrast. Pinned by the contrast test (Task 1) and dark screenshots (Tasks 3, 5).
2. **360px phone.** The headline row, hero panel and three-card row must stack with no horizontal scroll. Pinned by a `document.documentElement.scrollWidth <= innerWidth` check in Task 3 and Task 4.
3. **Reduced motion.** The strip must be static and still readable. Pinned by a Playwright check with `reducedMotion: "reduce"` in Task 4.
4. **Red error next to red button.** A form error and a "Sent back" badge beside a primary button must read as different things. Pinned by the dashboard screenshots in Task 5 (lab send-back, a failed form).
5. **Signed-in visitor on the landing page.** The fixed "Open my dashboard" pill must not cover the hero's chat button or the strip. Pinned by a signed-in screenshot in Task 4.

---

### Task 1: Red tokens

**Files:**
- Modify: `app/globals.css`
- Modify: `app/(public)/_landing/site-footer.tsx:41` (`bg-brand-navy` → `bg-brand-deep`)
- Modify: `app/(dashboard)/nurse/my-patients/page.tsx:95` (`bg-brand-gold` → `bg-step-current`)
- Modify: `app/page.tsx`, `app/(public)/_landing/demo-cards.tsx` (`shadow-[var(--gnh-shadow-brand)]` → `shadow-[var(--shadow-brand)]`)
- Modify: `app/(public)/_landing/hero-art.tsx` (`Pulse` uses `--accent`; drop the `gradient` prop if nothing still passes it)
- Modify: `components/ask-nimmi.tsx:396` (`bg-pulse` → `bg-accent`)
- Create: `components/theme-contrast.test.ts`

**Interfaces:**
- Produces: CSS custom properties `--brand`, `--brand-strong`, `--brand-light`, `--brand-deep`, `--shadow-brand`; Tailwind colours `brand`, `brand-deep` (replacing `brand-blue`, `brand-navy`, `brand-gold`, `pulse`, `pulse-soft`). All existing semantic tokens (`surface`, `raised`, `sunken`, `ink`, `muted`, `line`, `line-strong`, `accent`, `accent-strong`, `accent-ink`, `accent-soft`, `ok`, `old`, `missing`, `sentback`, `step-*`) keep their names.

- [ ] **Step 1: Write the failing test** `components/theme-contrast.test.ts`. It reads `app/globals.css`, resolves `var()` and `light-dark()` for each theme, and asserts WCAG contrast:

```ts
const TEXT_PAIRS = [ // ≥ 4.5
  ["ink", "surface"], ["ink", "surface-raised"], ["muted", "surface"], ["muted", "surface-raised"], ["muted", "surface-sunken"],
  ["accent", "surface"], ["accent", "surface-raised"], ["accent", "accent-soft"], ["accent-ink", "accent"], ["accent-ink", "accent-strong"],
  ["old", "old-soft"], ["missing", "missing-soft"], ["sentback", "sentback-soft"], ["ok", "ok-soft"],
];
for (const theme of ["light", "dark"] as const)
  it.each(TEXT_PAIRS)(`${theme}: %s on %s is at least 4.5:1`, (fg, bg) => expect(contrast(resolve(fg, theme), resolve(bg, theme))).toBeGreaterThanOrEqual(4.5));
it("white text on the deep brand band is at least 7:1", () => expect(contrast("#ffffff", resolve("brand-deep", "light"))).toBeGreaterThanOrEqual(7));
it("the brand is red", () => expect(hue(resolve("brand", "light"))).toSatisfy((h: number) => h >= 340 || h <= 10));
it("sent back is a different red from the brand", () => expect(resolve("sentback", "light")).not.toBe(resolve("accent", "light")));
```

- [ ] **Step 2: Run** `npm test -- theme-contrast`. Expected: FAIL on "the brand is red" and on unresolved `brand-deep`.
- [ ] **Step 3: Rewrite the token block in `app/globals.css`.** Replace every `--gnh-*` with the neutral names. Starting values (tune until the test passes): `--brand #c8102e`, `--brand-strong #a30d25`, `--brand-light #e5364b`, `--brand-deep #24090f`; page `#faf7f6`, raised `#ffffff`, sunken `#f3eeec`, line `#e8dfdc`, ink `#1f1416`, muted `#5f5053`; dark theme surface `#140b0d`, raised `#1f1215`, sunken `#0d0708`, accent `#ff8a96`, accent-strong `#ffb3bb`, accent-ink `#140b0d`, accent-soft `#4a1620`. `--sentback` light `#8f1239`, dark unchanged. `--shadow-brand: 0 8px 24px rgb(200 16 46 / 0.14)`. `dialog::backdrop` becomes `rgb(36 9 15 / 0.45)`. Update the comments: these are Nimmi's tokens now, not the hospital's.
- [ ] **Step 4: Update the call sites listed under Files.** Then `grep -rnE 'gnh-|brand-(blue|navy|gold)|\bpulse-soft\b|(bg|text)-pulse' app components` must print nothing.
- [ ] **Step 5: Run** `npm test && npm run lint`. Expected: all pass.
- [ ] **Step 6: Commit** `feat: red brand tokens replace the hospital blue`.

### Task 2: New logo

**Files:**
- Modify: `components/nimmi-logo.tsx`, `app/icon.svg`, `public/nimmi-logo.svg`
- Create (throwaway, not committed): `/tmp/nimmi-logos.html` with three variants

**Interfaces:**
- Produces: `NimmiLogo({ onDark?: boolean; className?: string })`, unchanged signature, so `site-header.tsx`, `site-footer.tsx` and `app-shell.tsx` need no edits.

- [ ] **Step 1: Draw three variants** on a 40×40 tile at one stroke weight, each shown at 16px, 40px and 96px on white, oxblood and dark: (a) red tile, white N whose diagonal is a single heartbeat spike, yellow dot at the spike's peak; (b) no tile: a red N-pulse mark with the dot, for a lighter header; (c) red circle tile, N cut out as negative space with the dot. Wordmark: "Nimmi", weight 800, tight tracking.
- [ ] **Step 2: Screenshot the sheet** to `docs/handoffs/red-redesign/screens/logo-variants.png` and show the founder. Proceed with (a) unless they choose otherwise.
- [ ] **Step 3: Implement the chosen variant** in `components/nimmi-logo.tsx` (no shine, no inner border; colours from `var(--brand)` / `var(--brand-light)` with hex fallbacks), then copy the tile to `app/icon.svg` and the full mark to `public/nimmi-logo.svg` with literal hex values.
- [ ] **Step 4: Verify** the favicon is legible at 16px (screenshot the tab or render the SVG at 16px) and the logo reads on the oxblood footer with `onDark`.
- [ ] **Step 5: Commit** `feat: new Nimmi logo`.

### Task 3: Landing page, top half

**Files:**
- Modify: `app/page.tsx`, `app/(public)/_landing/site-header.tsx`, `app/(public)/_landing/hero-art.tsx`
- Create: `app/(public)/_landing/hero.tsx` (headline row and dark panel), `app/(public)/_landing/landing.css` or a block in `app/globals.css` for the keyframes

**Interfaces:**
- Produces: `Hero()` server component; CSS classes `.spin-slow` (rotating badge, 24s linear) and `.marquee` (used in Task 4), both disabled under `prefers-reduced-motion: reduce`. Shared class strings exported from `hero.tsx`: `PILL_PRIMARY`, `PILL_GHOST`, `CARD` (`rounded-3xl bg-raised p-5`), `WRAP` (`mx-auto max-w-6xl px-4 sm:px-6`).

- [ ] **Step 1: Copy the reference** to `docs/handoffs/red-redesign/reference.jpeg` and look at it.
- [ ] **Step 2: Header.** Logo left, links centred, pills right; "Try the demo" pill gets an `ArrowUpRight` icon. No behaviour change to the mobile menu.
- [ ] **Step 3: Headline row.** `h1` "Where's my result?" in ink at `text-5xl`/`lg:text-7xl`, the existing pitch sentence beneath. Right side: an example status card (existing "Full blood count / Baraka Otieno, 34 / Example, synthetic data." with a `StatusBadge` for `in_analysis`) and a solid `bg-accent` card titled "7 steps" drawing seven rising bars with the current one in yellow with an ink edge.
- [ ] **Step 4: Dark panel.** `rounded-[2rem] bg-brand-deep text-white` with a faint repeating pill pattern (CSS gradient or inline SVG). Left: "24/7" + "The hospital is open day and night", "7 steps" + "From the doctor's order to the patient's phone". Centre: the vertical `StepTracker` card and a phone-frame mock of the patient's "My tests" list (static markup, `aria-hidden`, labelled "Example"). Bottom left: `PILL_PRIMARY` "Try the demo" → `/demo` and a round white button with `MessageCircle` → `/demo`, `aria-label="Try Ask Nimmi in the demo"`. Right edge: circular SVG `textPath` badge "Status for many · values for few ·" with `.spin-slow`, `aria-hidden`. Below `md`: the phone mock and badge are hidden.
- [ ] **Step 5: Chips and flag cards.** "Roles" label with six chips (`ROLES` names + `ArrowUpRight`, linking to `#roles`); two `CARD`s for Old and Missing using `FlagBadge` and the existing definitions.
- [ ] **Step 6: Verify in the browser** with `playwright-cli` at 1280px and 360px, light and dark: screenshots to `docs/handoffs/red-redesign/screens/landing-top-{1280,360}-{light,dark}.png`; at 360px `document.documentElement.scrollWidth <= window.innerWidth`. Compare against the reference and fix what's off.
- [ ] **Step 7: Run** `npm test && npm run lint`, then commit `feat: reference-led landing hero`.

### Task 4: Landing page, bottom half

**Files:**
- Modify: `app/page.tsx`, `app/(public)/_landing/demo-cards.tsx`, `app/(public)/_landing/pilot-form.tsx`, `app/(public)/_landing/site-footer.tsx`
- Create: `app/(public)/_landing/steps-strip.tsx`

**Interfaces:**
- Consumes: `CARD`, `PILL_PRIMARY`, `PILL_GHOST`, `WRAP`, `.marquee` from Task 3.
- Produces: `StepsStrip()`.

- [ ] **Step 1: "Seven steps, one answer".** Small "How it works" eyebrow pill, heading, intro, `PILL_PRIMARY` "Try the demo" and `PILL_GHOST` "Who sees what" (`#privacy`). Right: a large pulse-line SVG in `text-accent` with four floating `CARD`s (Ordered, Paid, In analysis, Released to patient; icon from `STEP_META`, text from `WHO_MOVES`). The full seven-step list stays below it as cards.
- [ ] **Step 2: Three-card row.** (1) "Who sees the value": six bars from `ACCESS`, filled for Nurse, Doctor, Lab and Patient with conditions, heading "Status for many, values for few"; each bar has its role label and a text "Sees the value" / "Never". (2) "Try every role": six role-initial circles and a dark pill "Try the demo". (3) "Follow your own tests": patient copy from `ROLES`, round chat button → `/demo`.
- [ ] **Step 3: Restyle kept sections** (desk, roles, access table, scenarios, demo cards, FAQ, pilot form) onto `CARD` surfaces on the page background with the eyebrow-pill + heading pattern. Copy unchanged. Scenarios keep "Scenario — not a real quote".
- [ ] **Step 4: `StepsStrip`.** The seven `STEP_META` labels joined by `✦`, duplicated once for a seamless loop, `aria-hidden`, `text-3xl font-bold`, on `bg-raised` above the footer. Under reduced motion: no animation, single copy, `overflow-hidden`.
- [ ] **Step 5: Footer** on `bg-brand-deep`; content unchanged.
- [ ] **Step 6: Verify** full-page screenshots at 1280px and 360px, light and dark (`landing-full-*.png`); the 360px overflow check; a run with reduced motion confirming the strip's computed `animation-name` is `none`; one signed-in screenshot (demo receptionist) confirming the "Open my dashboard" pill covers nothing interactive.
- [ ] **Step 7: Run** `npm test && npm run lint && npm run build`, then commit `feat: reference-led landing sections and steps strip`.

### Task 5: App-wide check and docs

**Files:**
- Modify: whatever the sweep finds (expected: none or a handful of class tweaks)
- Modify: `docs/design-decisions.md` (add D82), `PRODUCT.md` only if it states a colour

- [ ] **Step 1: Sweep.** Sign in with each demo account (`…+clerk_test@example.com`, code `424242`) and screenshot its home dashboard in light and dark, plus `/demo`, `/sign-in`, onboarding, a dialog, a toast, the patient tab bar at 360px, a lab send-back and a failed form. Save to `docs/handoffs/red-redesign/screens/`. Look for leftover blue, low contrast, and red errors that read as buttons.
- [ ] **Step 2: Fix what the sweep finds**, with a failing contrast-test row first where it is a token problem.
- [ ] **Step 3: Add D82** to `docs/design-decisions.md`: red palette with the final hex values, reference-led landing (layout only), new logo, Sent back/error stays red and is told apart by form; supersedes D51, D52 and D54's colours.
- [ ] **Step 4: Run** `npm test && npm run lint && npm run build`. Expected: all pass.
- [ ] **Step 5: Run `/ponytail-review`** on the branch diff and apply it.
- [ ] **Step 6: Commit** `docs: record the red redesign (D82)`.
