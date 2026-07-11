---
name: SG-FTT
description: Calm, focused study tool for the Singapore Final Theory Test
colors:
  signal-blue: "oklch(0.546 0.245 262.881)"
  signal-blue-deep: "oklch(0.488 0.243 264.376)"
  go-green: "oklch(0.596 0.145 163.225)"
  go-green-deep: "oklch(0.508 0.118 165.612)"
  go-green-tint: "oklch(0.979 0.021 166.113)"
  stop-red: "oklch(0.577 0.245 27.325)"
  stop-red-deep: "oklch(0.505 0.213 27.518)"
  stop-red-tint: "oklch(0.971 0.013 17.38)"
  ink: "oklch(0.141 0.005 285.823)"
  graphite: "oklch(0.442 0.017 285.786)"
  pencil: "oklch(0.552 0.016 285.938)"
  hairline: "oklch(0.92 0.004 286.32)"
  chalk: "oklch(0.967 0.001 286.375)"
  whisper: "oklch(0.985 0 0)"
  desk-white: "oklch(1 0 0)"
typography:
  headline:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: 1.2
  title:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  md: "8px"
  lg: "10px"
  xl: "14px"
  full: "9999px"
spacing:
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.signal-blue}"
    textColor: "{colors.desk-white}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0 10px"
    height: "32px"
  button-primary-hover:
    backgroundColor: "{colors.signal-blue-deep}"
    textColor: "{colors.desk-white}"
  button-outline:
    backgroundColor: "{colors.desk-white}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0 10px"
    height: "32px"
  button-outline-hover:
    backgroundColor: "{colors.chalk}"
    textColor: "{colors.ink}"
  option-row:
    backgroundColor: "{colors.desk-white}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "12px 16px"
  option-row-correct:
    backgroundColor: "{colors.go-green-tint}"
    textColor: "{colors.go-green-deep}"
  option-row-incorrect:
    backgroundColor: "{colors.stop-red-tint}"
    textColor: "{colors.stop-red-deep}"
  card:
    backgroundColor: "{colors.desk-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "16px"
---

# Design System: SG-FTT

## 1. Overview

**Creative North Star: "The Quiet Study Hall"**

SG-FTT is a distraction-free desk. A learner sits down with one job — pass the Singapore Final Theory Test — and everything on screen either serves the current card or question, or recedes. The room is silent: a single centered column (max-width 896px) on plain white, hairline borders instead of boxes-in-boxes, one blue that only ever means "act here", and type set a full notch larger than framework defaults because study sessions are long and often held at arm's length on a phone.

The system speaks the domain's own language for feedback. Right and wrong are verdicts delivered in traffic vocabulary — Go Green and Stop Red — always paired with an icon so color is never the only channel. Feedback is factual and steady: a wrong answer is information, not a setback, and a finished quiz gets a plain score, never a celebration. This system explicitly rejects gamified Duolingo-style learning apps: no mascots, confetti, XP, streak-pressure mechanics, or cartoon energy.

**Key Characteristics:**
- One quiet column on Desk White; the content column is the whole interface
- One accent with one job: Signal Blue means "act here" (actions, links, focus)
- Verdicts in traffic language: Go Green / Stop Red, always icon + tint + text together
- Flat, hairline-bordered surfaces; shadow appears only as interaction feedback
- Large unhurried type (18px body) in a single family, Geist
- Motion is state feedback in ~150ms; no choreography, no ceremony

## 2. Colors

A restrained palette: zinc-family neutrals carry the room, one action blue, and a green/red verdict pair that appears only as feedback.

### Primary
- **Signal Blue** (oklch(0.546 0.245 262.881), ≈ #155dfc): the only accent. Primary buttons, links, focus rings, and hover-highlighted card borders. If an element is not actionable, it is not blue.
- **Signal Blue Deep** (oklch(0.488 0.243 264.376), ≈ #1447e6): hover state of Signal Blue surfaces.

### Secondary
- **Go Green** (oklch(0.596 0.145 163.225), ≈ #009966): the "correct" verdict. Selected-correct option borders, check icons, score numerators, pass verdicts.
- **Go Green Deep** (oklch(0.508 0.118 165.612), ≈ #007a55): text on Go Green Tint surfaces.
- **Go Green Tint** (oklch(0.979 0.021 166.113), ≈ #ecfdf5): background wash of a correct-answer row.

### Tertiary
- **Stop Red** (oklch(0.577 0.245 27.325), ≈ #e7000b): the "incorrect" verdict. Selected-wrong option borders, X icons, fail verdicts. Doubles as the destructive token.
- **Stop Red Deep** (oklch(0.505 0.213 27.518), ≈ #c10007): text on Stop Red Tint surfaces.
- **Stop Red Tint** (oklch(0.971 0.013 17.38), ≈ #fef2f2): background wash of an incorrect-answer row.

### Neutral
- **Ink** (oklch(0.141 0.005 285.823), ≈ #09090b): headings, question stems, option text — the reading color.
- **Graphite** (oklch(0.442 0.017 285.786), ≈ #52525c): secondary prose such as topic descriptions.
- **Pencil** (oklch(0.552 0.016 285.938), ≈ #71717b): metadata — flashcard counts, score sentences, captions. Floor for text on white; never lighter for words.
- **Hairline** (oklch(0.92 0.004 286.32), ≈ #e4e4e7): the universal 1px border that defines every surface edge.
- **Chalk** (oklch(0.967 0.001 286.375), ≈ #f4f4f5): subtle fills — letter badges, hover washes, skeleton blocks.
- **Whisper** (oklch(0.985 0 0), ≈ #fafafa): the faintest hover wash on option rows.
- **Desk White** (oklch(1 0 0), #ffffff): the page and every card surface. The room itself.

### Named Rules
**The Signal Rule.** Signal Blue is spent on exactly three things: primary actions, links, and focus indicators. Its scarcity is what makes "act here" legible at a glance. Decorative blue is forbidden.

**The Verdict Rule.** Go Green and Stop Red exist only as verdicts on an answer. They never decorate, never brand, and never appear alone: a verdict is always icon + tinted surface + text together, so color-blind learners get the same answer everyone else does.

Maintenance note: the CSS token layer in `app/globals.css` still carries the shadcn default near-black `--primary`; components currently apply Signal Blue via utility classes. When reconciling, `--primary` becomes Signal Blue — this file is the canonical statement of intent.

## 3. Typography

**Body Font:** Geist (with system-ui, sans-serif fallback)
**Mono Font:** Geist Mono (loaded; reserved for data/statistics contexts)

**Character:** One modern sans carries everything — headings, questions, buttons, metadata. No display font, no pairing games. Hierarchy is built from two weights (400, 600) and a deliberately enlarged scale, which keeps the room quiet while staying effortlessly readable on a phone at arm's length.

### Hierarchy
- **Headline** (600, 2.25rem / 36px, 1.2): page titles — the home headline, topic page titles. One per screen.
- **Title** (600, 1.5rem / 24px, 1.3): card titles — topic names, "Quiz Complete".
- **Body** (400, 1.125rem / 18px, 1.6): the workhorse — question stems, answer options, flashcard faces, descriptions. Cap prose at 65–75ch.
- **Label** (500, 1rem / 16px): buttons, links, metadata counts. (`text-sm` renders 16px in this project — the scale is intentionally one notch up.)

### Named Rules
**The Reading Distance Rule.** The whole type scale sits one notch larger than framework defaults (base is 18px, small is 16px) because learners study in long sessions on phones. Never reintroduce 12–14px UI text; the only exception is the 12px letter inside option badges, which is a glyph, not prose.

Wiring note: `--font-sans` in `app/globals.css` currently references itself instead of `--font-geist-sans`, so Geist is loaded but may not render. Point `--font-sans: var(--font-geist-sans)` to make the canonical font actually apply.

## 4. Elevation

This system is flat, borders first. Every surface — cards, option rows, the header — is defined by a 1px Hairline border on Desk White, not by shadow. Depth exists only as interaction feedback: interactive cards carry a whisper of shadow at rest and lift slightly on hover; nothing floats for decoration.

### Shadow Vocabulary
- **rest-hint** (`box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)`): the resting state of clickable cards (topic cards, flashcards). Signals "this is pressable", nothing more.
- **hover-lift** (`box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)`): hover state of the same cards. The full extent of elevation in this system.

### Named Rules
**The Flat-at-Rest Rule.** Shadows are a response, not a property. If an element isn't interactive, it has a border and no shadow. If a shadow is visible without a pointer nearby, something is wrong.

## 5. Components

Component character: **quiet surfaces, tactile presses**. Everything is visually restrained at rest, but every press answers with physical feedback — buttons dip 1px, cards compress to 99% scale. The interface feels like it's made of real material without ever raising its voice.

### Buttons
- **Shape:** gently rounded (10px radius), compact height (32px), 1rem medium-weight label.
- **Primary:** Signal Blue fill, white text; hover deepens to Signal Blue Deep; active dips 1px (`translateY(1px)`).
- **Outline:** Desk White fill, Hairline border, Ink text; hover washes Chalk.
- **Ghost / Destructive / Link:** transparent with Chalk hover wash; Stop Red at 10% tint for destructive; plain Signal Blue underline-on-hover for links.
- **Focus:** 3px ring at 50% opacity of the accent, on a matching border. Always visible, never removed.
- **Disabled:** 50% opacity, pointer events off.

### Cards / Containers
- **Corner Style:** 14px radius (10px for link-cards like topic tiles).
- **Background:** Desk White, always.
- **Border:** 1px Hairline; hoverable cards shift the border toward Signal Blue's light range on hover.
- **Shadow Strategy:** rest-hint → hover-lift (see Elevation); non-interactive containers get no shadow.
- **Internal Padding:** 16px standard (`--card-spacing`), 24–32px for the flashcard face.

### Option Row (signature component)
The quiz answer row is the heart of the product — a full-width bordered row: circular letter badge (24px, Chalk fill, Graphite letter) + answer text + verdict icon slot.
- **Default:** Desk White, Hairline border; hover nudges border darker and washes Whisper.
- **Correct:** Go Green border, Go Green Tint fill, Go Green Deep text, badge fills Go Green with white letter, Check icon appears.
- **Incorrect:** Stop Red border, Stop Red Tint fill, Stop Red Deep text, badge fills Stop Red with white letter, X icon appears.
- **After a selection:** unchosen rows dim to 50% opacity and stop accepting pointer events — the verdict owns the screen.

### Flashcard
A centered Desk White card (max-width 512px, min-height 240px) that shows the question face, then instantly reveals the answer on tap — no flip theatrics. Cursor and press feedback (`scale(0.99)`) carry the tactility.

### Navigation
A single hairline-bordered top bar with the wordmark (1.25rem, semibold, Ink) that turns Signal Blue on hover. No menu until the product needs one. Content sits in one centered `max-w-4xl` column with 24px side padding.

### Skeletons
Loading states are Chalk-colored pulsing blocks shaped like the content they replace (skeleton cards mirror topic cards). Never a centered spinner.

## 6. Do's and Don'ts

### Do:
- **Do** spend Signal Blue on exactly three things: primary actions, links, focus rings. If it isn't actionable, it isn't blue.
- **Do** deliver every verdict through three channels at once — icon + tinted surface + text. Never color alone.
- **Do** keep body text at 1.125rem (18px) or larger, and metadata no lighter than Pencil (≈ #71717b) on white.
- **Do** keep surfaces flat at rest: 1px Hairline borders define edges; shadows exist only as hover/press feedback on interactive cards.
- **Do** give every press physical feedback: buttons dip 1px, cards compress to 99%.
- **Do** keep state transitions to ~150ms color/shadow fades, with a `prefers-reduced-motion` instant alternative.

### Don't:
- **Don't** drift toward "gamified Duolingo-style learning apps: no mascots, confetti, XP, streak-pressure mechanics, or cartoon energy" (PRODUCT.md, verbatim).
- **Don't** celebrate. A finished quiz gets a plain factual score, one icon, and next steps. No fireworks, no trophies, no streak banners.
- **Don't** add a fourth hue. The palette is complete: one action color, one verdict pair, zinc neutrals. A new color must earn a system-level role before it appears anywhere.
- **Don't** hardcode new color utilities in components; route color through the token layer and reconcile `--primary` to Signal Blue rather than deepening the drift.
- **Don't** use side-stripe borders (left/right accent stripes), gradient text, glassmorphism, or nested cards.
- **Don't** choreograph. No orchestrated page entrances, no staggered section reveals, no flip animations on flashcards.
- Audit test: if a screen would look at home in a mobile game — badges, streaks, bouncing characters — it has failed the Study Hall.
