# Red redesign: landing page, app-wide theme, new logo

Date: 2026-12-15. Status: awaiting founder approval.

## Intent

Reference image: `/home/antonypeter/Downloads/WhatsApp Image 2026-12-15 at 10.43.40.jpeg` (copy it to `docs/handoffs/red-redesign/reference.jpeg` when the build starts; the builder must look at it).

The founder supplied a reference landing page (a blue health-AI template) and asked for Nimmi's UI to follow "this specific UI" in a **reddish theme**, with a **much better logo**. The current landing page reads as a plain document; the reference reads as a product: a big headline, a dark rounded hero panel, pill buttons, chips, white rounded cards and a moving word strip.

## Goals

1. The public landing page (`app/page.tsx`, `app/(public)/_landing/*`) follows the reference's layout and feel.
2. The whole app is red: landing, `/demo`, sign-in, onboarding and every dashboard (founder chose "whole app", option A).
3. A new Nimmi logo, used in the header, footer, app shell, `app/icon.svg` and `public/nimmi-logo.svg`.

## Non-goals

- No change to dashboard layouts, navigation, copy or behaviour. Dashboards change colour only.
- No new landing claims. Existing copy and sections stay; they are re-housed in the new layout.
- No new dependencies. The moving strip and rotating badge are CSS only.
- No change of typeface. Atkinson Hyperlegible stays (chosen for legible patient codes).

## Anti-goals

- Invented numbers, testimonials or people. `PRODUCT.md` forbids them, so the reference's "98%", "+17.2%" and "+2,4k" cards are not copied.
- The reference's name, logo, photos, 3D heart or copy. Layout and feel only (same rule as D54).
- A Guru Nanak Hospital logo. Co-branding stays as text until the founder supplies assets.
- A "Sent back" flag or an error that could be mistaken for an ordinary button. They are told apart by form, not hue: flags and errors are soft-tinted badges or messages with an icon and a label; buttons are solid pills.
- Any state shown by colour alone (D36).
- A heavier page. Patients are on low-end Android phones and slow data: no photos, no JS animation libraries.

## Constraints

- Colours live in `app/globals.css` as tokens with `light-dark()`; both themes must work.
- Text contrast at least 4.5:1, large text and UI edges at least 3:1, in light and dark.
- Yellow stays the current-step fill, always with an ink edge or ink text (D52).
- Motion respects `prefers-reduced-motion` (the global rule already shortens animations; the strip must also stop scrolling).
- Next.js 16 with Cache Components: read `node_modules/next/dist/docs/` before touching routing or caching. The landing page keeps its `Suspense` boundaries around `SignedInRedirect` and `DemoCards`.

## Approaches

| | Approach | Trade-off |
|---|---|---|
| A (chosen) | Retheme the whole app to red through the shared tokens, and rebuild the landing page layout. | One brand everywhere. Flag and error colours must be re-separated from the brand red. Supersedes D51, D52 and the colour part of D54. |
| B | Red on the public pages only, dashboards stay hospital blue. | Smaller and safer, but the app changes colour at sign-in. |
| C | Keep the current landing layout and only swap blue for red. | Cheapest, but ignores the reference the founder asked for. |

The founder picked A.

## Design

### Palette (builder's values; these are proposals, tune for contrast)

- **Brand red**: crimson around `#c8102e`; strong `#a30d25`; light `#e5364b`. Dark-theme accent around `#ff8a96`.
- **Dark panel / footer**: deep oxblood-ink around `#24090f` (replaces navy). It plays the role of the reference's dark navy hero panel.
- **Neutrals**: warm off-white page `#faf7f6`, white cards, warm grey lines. Dark theme: near-black with a faint red tint.
- **Current step**: yellow `#ffcc00`, unchanged.
- **Flags**: Old stays amber, Missing stays purple, OK stays green. **Sent back, errors and the emergency chip stay red**, on the existing `sentback` token (it is the generic error colour in about 25 dashboard files, so no call sites change). Its red is kept a darker, bluer shade than the brand crimson, and every use already carries an icon and a label. (Claude's call: an earlier draft moved Sent back to blue; that would have turned every error blue or meant editing 25 files.)
- The separate `--pulse` red merges into the brand red.
- Token names: the `--gnh-*` set is no longer the hospital's palette. Rename to neutral names (`--brand`, `--brand-strong`, `--brand-deep`, ...) and update the few call sites (`brand-navy`, `brand-gold`, `gnh-shadow-brand`). (Claude's call.)

### Landing page, top to bottom

Each slot of the reference is filled with something true about Nimmi.

```
[logo]      How it works  Privacy  Roles  For hospitals      (Sign in) (Try the demo ↗)

Where's my result?                               ┌ example ──┐ ┌ red card ─┐
Nimmi tracks every lab test at Guru Nanak        │ FBC       │ │ 7 steps   │
Hospital, from order to the patient's phone.     │ In analysis│ │ ▂ ▃ ▅ ▆ █ │
                                                 └───────────┘ └───────────┘
┌──────────────────── dark rounded panel ─────────────────────────────────┐
│ 24/7                    ┌ step tracker ┐  ┌ patient phone ┐   (rotating  │
│ Open all day, all night │ card         │  │ view          │    badge)    │
│ 7 steps                 └──────────────┘  └───────────────┘              │
│ (Try the demo) (💬)                                                      │
└──────────────────────────────────────────────────────────────────────────┘
Roles                         ┌ Old ──────────────┐ ┌ Missing ───────────┐
(Reception ↗)(Nurse ↗)(Doctor ↗)│ past its usual  │ │ never got past Paid│
(Lab ↗)(Accounts ↗)(Patient ↗)│ turnaround time   │ │                    │
                              └───────────────────┘ └────────────────────┘
```

1. **Header**: logo left, section links centred, pill buttons right. Mobile menu unchanged in behaviour.
2. **Headline row**: large ink headline and one-line pitch on the left; on the right two small cards: an example test status, and a solid red card drawing the seven steps as rising bars (a diagram of the flow, not a metric).
3. **Dark hero panel**: rounded, oxblood, with a soft repeating pill pattern like the reference. In place of the doctor photos: the real `StepTracker` card and a small patient-phone mock built from existing components. Two true facts on the left: "24/7" with "The hospital is open day and night" (`PRODUCT.md`, Operating Context) and "7 steps". Pill "Try the demo" button with a round chat-bubble button beside it; both are links to `/demo` (the round one labelled "Try Ask Nimmi in the demo"). No public assistant is added. (Claude's call.) A slowly rotating circular text badge: "Status for many · values for few".
4. **Chips and feature cards**: role chips link to `#roles`; two white cards explain the Old and Missing flags using the real `FlagBadge`.
5. **"Seven steps, one answer"** (reference's "About us"): text and two buttons on the left; on the right a large pulse-line illustration with small floating cards for individual steps and who moves them.
6. **Three-card row**: "Who sees the value" (bars drawn from the access table: 4 of 6 roles), "Try every role" (role initials in circles and a "Try the demo" button), and a patient card ("Follow your own tests").
7. **Kept sections, restyled as rounded cards**: What changes at the desk, Who it helps, the access table, scenarios (still labelled "not a real quote"), demo cards, FAQ, pilot form.
8. **Moving strip** above the footer: Ordered ✦ Paid ✦ Sample collected ✦ In analysis ✦ Verified ✦ With doctor ✦ Released. Decorative, `aria-hidden`, static under reduced motion.
9. **Footer**: oxblood band, same content.

Phone layout (360px): everything stacks; the hero panel shows the step tracker only; chips wrap; cards go one per row.

### Rest of the app

Token change only. After it, check each role's dashboard, onboarding, sign-in (Clerk appearance), dialogs, toasts and the patient tab bar in light and dark for contrast and for anything that still looks blue. The dialog backdrop tint and brand shadow become red-tinted.

### Logo

A red rounded tile holding a white N whose diagonal is one clean heartbeat spike, with the yellow dot as "the test's current step"; beside it a heavier, tighter "Nimmi" wordmark. Simpler than the current mark: one stroke weight, no shine or inner border, and legible at 16px for the favicon. The builder shows the founder two or three drawn variants in the browser during the build. This does not block the theme or landing work: they proceed with the recommended variant, and swapping it is a one-component change. (Claude's call.)

### Docs

Add D82 to `docs/design-decisions.md` (red palette, reference-led landing, new logo; supersedes D51, D52 and D54's colours). Update the stale colour comment in `PRODUCT.md` if any.

## Checks

- `npm test` and lint pass (colour-dependent tests updated).
- Contrast of every token pair computed and listed, light and dark.
- Playwright screenshots of the landing page at 360px and 1280px in light and dark, plus one dashboard per role, saved under `docs/handoffs/red-redesign/screens/`.

## Left to the builder

Exact hex values, spacing, the pill pattern, illustration drawing, and how the landing page is split into components.
