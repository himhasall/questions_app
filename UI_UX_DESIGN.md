# UI/UX Design Document — v2

**References:** PRD.md (source of truth), APP_FLOW.md, TRD.md
**Stack:** Vite + React + Tailwind + Framer Motion
**Inspiration source:** 21st.dev component library (Card Stack, Geometric Background, Shiny Button, Gradient Selector, Tinder-Like Swipe)

---

## 1. Visual Identity

### Mood

"Late-night couch energy." The app feels like a 2am text thread that became the best conversation of the year — playful on the surface, raw underneath. Every visual choice reinforces the same dual truth: this is a *game*, and it is also *real*.

The visual language is bold and tactile. It should feel like something a person designed because they genuinely wanted it to exist, not a template.

### Design Style: Neubrutalism × Dark Glow

The primary card and UI language is **Neubrutalism** — bold black outlines, offset shadows, flat color, no gradients on card surfaces. But the *environment* they sit in is warm and atmospheric: a deep navy background with glowing light blobs, floating emoji, and gradient-lit buttons.

This split creates productive tension: the cards feel grounded and readable (neubrutalism), while the world around them feels alive and intimate (dark glow).

**Neubrutalism rules (cards and interactive tiles):**
- Bold borders: 2–3px solid `#0F172A`
- Offset box-shadow: `6px 6px 0 #0F172A`
- Border-radius: 12–16px (softened from the classic 0px — blunt corners feel aggressive for this context)
- Flat surface color — no gradients on card background
- Typography does the heavy lifting

**Dark glow rules (background and CTAs):**
- App background: `#0F172A` (deep navy)
- Soft radial gradient blobs at low opacity (from the Geometric component pattern)
- Primary buttons use layered gradient backgrounds with inner glow
- Level select cards use color-specific gradient glows

---

### Color Palette

**App-wide design tokens:**

| Token | Hex | Usage |
|-------|-----|-------|
| `--bg-app` | `#0F172A` | Full-bleed app background |
| `--bg-card` | `#FFFDF7` | Question card surface (warm white) |
| `--text-on-card` | `#0F172A` | All text on the question card |
| `--text-on-dark` | `#F8FAFC` | Primary text on dark background |
| `--text-muted` | `#94A3B8` | Secondary labels, hints on dark bg |
| `--border-ink` | `#0F172A` | Neubrutalism card borders |
| `--shadow-ink` | `#000000` | Offset shadow color |
| `--glow-overlay` | `rgba(255,255,255,0.04)` | Subtle SVG grid overlay on background |

**Level color tokens:**

| Level | Primary | Surface | Glow | Text on primary |
|-------|---------|---------|------|----------------|
| Casual | `#F59E0B` (amber-500) | `#FEF3C7` (amber-100) | `rgba(245,158,11,0.15)` | `#0F172A` |
| Catching Feelings | `#E11D48` (rose-600) | `#FFF1F2` (rose-50) | `rgba(225,29,72,0.15)` | `#FFFFFF` |
| Exposed | `#9333EA` (purple-600) | `#F3E8FF` (purple-100) | `rgba(147,51,234,0.15)` | `#FFFFFF` |

**Contrast ratios (WCAG verified):**

| Pairing | Ratio | Status |
|---------|-------|--------|
| `#0F172A` on `#FFFDF7` (card text) | ~18:1 | AAA |
| `#0F172A` on `#F59E0B` (Casual badge) | ~6.5:1 | AA |
| `#FFFFFF` on `#E11D48` (Catching Feelings) | ~4.6:1 | AA |
| `#FFFFFF` on `#9333EA` (Exposed) | ~4.8:1 | AA |
| `#94A3B8` on `#0F172A` (muted, large text only) | ~3.8:1 | AA large text |

---

### Typography

| Role | Font | Weight | Size |
|------|------|--------|------|
| App name / hero | Fredoka | 700 | 40–48px |
| Level names | Fredoka | 600 | 22–26px |
| Question text on card | Fredoka | 500 | 22–25px |
| Level taglines | Nunito | 400 | 15–16px |
| Labels / badges | Nunito | 600 | 11–13px (letter-spacing: 0.06em) |
| Body / helper | Nunito | 400 | 14–16px |

Google Fonts import:
`https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Nunito:wght@300;400;500;600;700&display=swap`

Question text: line-height 1.55. Never truncate — card expands to fit content.

---

## 2. Background Layer

### Animated Grid + Blob System

Inspired directly by the **Card Stack** and **Geometric** components from 21st.dev. The background has two layers:

#### Layer 1: SVG Grid (static, z-index 0)
A subtle orthogonal grid rendered as an SVG pattern:
```
stroke: rgba(255,255,255,0.06)
strokeWidth: 0.5
gridSize: 40×40px
opacity: 0.08–0.10 (barely visible)
```
This pattern is `pointer-events: none`, `aria-hidden="true"`, covers the full viewport.

#### Layer 2: Floating Emoji (animated, z-index 1)

24–28 emoji characters distributed across the screen at low opacity. Each floats gently on its own cycle.

**Animation pattern** (from Geometric component's `y: [0, 15, 0]` float):
```
Framer Motion animate:
  y: [0, randomBetween(8, 14), 0]
transition:
  duration: randomBetween(6, 11)     // each emoji gets a unique duration
  repeat: Infinity
  ease: "easeInOut"
  delay: randomBetween(0, -6)        // negative delay = starts mid-cycle (no all-at-once pop)
```

**Emoji specs:**
- font-size: randomized 28–52px per emoji
- opacity: randomized 0.08–0.13
- Positions: deterministic pseudo-random per level (seeded by level name → consistent layout between visits)
- `pointer-events: none`, `user-select: none`, `aria-hidden="true"`
- z-index: 1 (below all UI, above grid)

**Emoji sets per level:**

| Screen | Emoji pool |
|--------|-----------|
| Landing (no level) | Mixed from all three sets |
| Casual | 🌻 🎲 🌈 ☕ 🎵 🌙 ⭐ 🌿 🎪 🦋 🍕 🎈 |
| Catching Feelings | 💌 🥺 ✨ 🌸 💭 🌊 🕊️ 💫 🫶 🌷 🌙 📝 |
| Exposed | 🔥 💜 🌙 ⚡ 🫦 💋 🌹 🌑 💎 🥀 ✨ 🖤 |

#### Reduced Motion
When `prefers-reduced-motion: reduce` is detected:
- Layer 1 (grid): stays static — no change
- Layer 2 (emoji): all Framer Motion `y` animations replaced with `y: 0` (static placement only, no float)

---

## 3. Screen Layouts

### Screen A: Landing / Level Select

**Context:** Entry point on cold open AND the screen returned to when switching levels mid-session. No separate splash — level options are immediately visible. Target: under 10 seconds from open to first card.

**Layout (375px base, mobile-first):**

```
┌───────────────────────────────────────┐
│  [SVG GRID — full bleed, z:0]         │
│  [FLOATING EMOJI — z:1]               │
│                                       │
│  ╔═══════════════════════════════╗    │
│  ║  [App Name — Fredoka 700 44px]║    │  ← --text-on-dark, centered
│  ║  [Tagline — Nunito 400 15px]  ║    │  ← --text-muted, centered
│  ╚═══════════════════════════════╝    │
│              ↕ 32px                   │
│  ┌─────────────────────────────────┐  │
│  │ [amber glow aura behind card]   │  │
│  │  CASUAL              🌻         │  │  ← Nunito 600, 12px, all-caps + emoji
│  │  Warm-up. No pressure.          │  │  ← Nunito 400, 15px
│  │  Preferences · Opinions · Fun   │  │  ← Nunito 400, 13px, muted
│  └─────────────────────────────────┘  │
│              ↕ 16px                   │
│  ┌─────────────────────────────────┐  │
│  │ [rose glow aura]                │  │
│  │  CATCHING FEELINGS      💌      │  │
│  │  Getting real.                  │  │
│  │  Feelings · Firsts · Unsaids    │  │
│  └─────────────────────────────────┘  │
│              ↕ 16px                   │
│  ┌─────────────────────────────────┐  │
│  │ [purple glow aura]              │  │
│  │  EXPOSED                🔥      │  │
│  │  The brave tier.                │  │
│  │  Deep stuff. A little flirty.   │  │
│  └─────────────────────────────────┘  │
│                                       │
└───────────────────────────────────────┘
```

**Level card specs (Neubrutalism):**
- Background: level surface color (e.g., `#FEF3C7` for Casual)
- Border: 2px solid `#0F172A`
- Box-shadow: `4px 4px 0 #0F172A`
- Border-radius: 12px
- Padding: 20px 24px
- Min-height: 96px

**Level card glow aura (dark glow layer, z-index -1 relative to card):**
Inspired by the Gradient Selector component. A soft radial glow sits behind each level card:
```css
/* Behind each card: */
background: radial-gradient(ellipse 80% 60% at 50% 50%, [level-glow-color], transparent)
width: calc(100% + 24px)
height: calc(100% + 24px)
position: absolute, top: -12px, left: -12px
blur: 20px
opacity: 0.6
pointer-events: none
```
This makes each card feel like it's glowing with its own color in the dark.

**Tap/press interactions:**
- `whileTap={{ scale: 0.97 }}` (Framer Motion)
- Box-shadow collapses to `2px 2px 0 #0F172A` on press
- Haptic: `navigator.vibrate(8)`
- Immediate `useNavigate()` to `/play/:level`

---

### Screen B: Card Screen

**Context:** The main interaction surface. Shows one question card at a time, with 2 ghost cards peeking behind it to suggest a deck.

**Layout:**

```
┌───────────────────────────────────────┐
│  [SVG GRID — full bleed, z:0]         │
│  [FLOATING EMOJI — z:1, level set]    │
│                                       │
│  ┌─ Header (z:20) ─────────────────┐  │
│  │  [← Levels]      [LEVEL BADGE]  │  │
│  └─────────────────────────────────┘  │
│                                       │
│         ╔═══════════════════╗         │  ← ghost card 2 (darkest, furthest back)
│        ╔═══════════════════╗╝         │  ← ghost card 1
│       ╔═══════════════════╗╝          │  ← front question card
│       ║ [6px accent bar]  ║           │
│       ║                   ║           │
│       ║  "What's one      ║           │  ← Fredoka 500, 22–24px
│       ║   thing you       ║           │
│       ║   assumed about   ║           │
│       ║   me..."          ║           │
│       ║                   ║           │
│       ║  ─────────────── ║           │
│       ║  CASUAL   3 / 50 ║           │  ← Nunito 600, 11px
│       ╚═══════════════════╝           │
│                                       │
│  [● ● ● ● ●] ← progress dots         │
│                                       │
│  ┌─────────────────────────────────┐  │
│  │   [skip]      [next card →]     │  │
│  └─────────────────────────────────┘  │
│                                       │
└───────────────────────────────────────┘
```

#### Ghost Card Stack (Deck Visual)

Directly adapted from the **Card Stack** component on 21st.dev. The 2 ghost cards behind the front card make the deck feel physical.

```
Configuration (from 21st.dev Card Stack):
  offset: 10           // each card peeks out 10% above the one in front
  scaleStep: 0.06      // each card behind is 6% smaller
  dimStep: 0.15        // each card behind is 15% less bright
  spring: { stiffness: 170, damping: 26 }
```

Ghost card rendering:
- Card i=0: front card (full brightness, full scale, draggable)
- Card i=1: `top: -10%`, `scale: 0.94`, `filter: brightness(0.85)`, `z-index: lower`
- Card i=2: `top: -20%`, `scale: 0.88`, `filter: brightness(0.70)`, `z-index: lowest`
- Ghost cards: not draggable, purely decorative, `aria-hidden="true"`

All position/scale changes animate with `spring({ stiffness: 170, damping: 26 })` so when the front card exits, ghost cards smoothly promote forward.

#### Question Card Specs

- Background: `#FFFDF7` (warm white)
- Border: 3px solid `#0F172A`
- Left accent stripe: 6px, level primary color (via `border-left: 6px solid [level-primary]`)
- Box-shadow: `6px 6px 0 #0F172A`
- Border-radius: 16px
- Padding: 32px 28px 20px 34px (extra left for accent stripe clearance)
- Min-height: 280px (auto-expands for long questions)
- Question text: Fredoka 500, 22–24px, line-height 1.55, `--text-on-card`

**3D Tilt on Drag** (from Card Stack's `useMotionValue + useTransform` pattern):
```
dragY = useMotionValue(0)
rotateX = useTransform(dragY, [-200, 0, 200], [15, 0, -15])
// Applied to motion.div: style={{ rotateX, transformPerspective: 1000 }}
```
As the user drags, the card tilts in 3D — subtle, physical, satisfying.

#### Progress Dots (from Card Stack's dot indicator)

A row of animated dots showing position in the deck:
```
Active dot:  h-1.5, w-8, rounded-full, level primary color
Inactive dot: h-1.5, w-1.5, rounded-full, rgba(255,255,255,0.3)
Transition:  width change with Framer Motion (spring, 200ms)
```

#### Action Button Specs

**"Next card →" (primary CTA)** — adapted from **Shiny Button** and **Button Shiny** on 21st.dev:
```
Multi-layer gradient background:
  Layer 1 (base):   level primary color
  Layer 2 (inner):  linear-gradient from 40% transparent to level primary
  Layer 3 (shine):  inset 0 0 15px rgba(255,255,255,0.12)  ← inner glow
  Layer 4 (hover):  opacity 0 → 1 on hover, lighter tint

Border: 2px solid #0F172A
Border-radius: 10px
Height: 52px
flex-grow: 2
Font: Fredoka 600, 16px
Text: level primary on-color token
whileTap: scale 0.97
```

**"skip" (secondary):**
```
Background: transparent
Border: none
Color: --text-muted (#94A3B8)
Height: 52px
flex-grow: 1
Font: Nunito 400, 14px
whileTap: scale 0.97, opacity 0.6
```

#### Header Bar

- Height: 56px, horizontal padding: 20px
- "← Levels": Nunito 500, 14px, `--text-on-dark`, tap area padded to 44×44px
- Level badge: pill chip — Nunito 600, 11px, all-caps; level surface bg, level primary border 2px

---

### Screen C: Level-Exhausted Card

Uses the identical card frame as a question card — no modal, no toast, no visual interruption. It's another card in the deck.

```
│       ╔═══════════════════════════╗   │
│       ║ [6px accent bar]          ║   │
│       ║                           ║   │
│       ║   you've seen            ║   │  ← Fredoka 600, 24px, centered
│       ║   them all.              ║   │
│       ║                           ║   │
│       ║  Reshuffling the deck —  ║   │  ← Nunito 400, 15px, muted
│       ║  everything's fair game  ║   │
│       ║  again.                  ║   │
│       ║                           ║   │
│       ║  ─────────────────────── ║   │
│       ║                all seen  ║   │
│       ╚═══════════════════════════╝   │
│                                       │
│  ┌─────────────────────────────────┐  │
│  │         [keep going →]          │  │  ← primary CTA, full-width
│  └─────────────────────────────────┘  │
```

- Same card spec as question card (border, shadow, accent stripe)
- Skip button hidden (renders `null`, not `display:none`)
- Exhausted card enters with the identical draw animation as a question card
- Heavy haptic fires when this card appears: `navigator.vibrate([20, 50, 20])`

---

## 4. Card Animation Specification

### Animation Design Principles (from 21st.dev)

1. Exit faster than enter (per Motion guidelines): enter 280ms, exit 200ms
2. Spring physics for all card motion — not cubic-bezier
3. `stiffness: 170, damping: 26` — the specific values from the tested Card Stack component
4. Use `transform` + `opacity` only — never `width`, `height`, `top`, `left`
5. `isAnimating` flag prevents double-tap during transition

### Draw — New Card Entering

Adapted from the Card Stack's `initial → animate` on `motion.li`:

```
initial:
  translateY: 40px
  scale: 0.96
  opacity: 0

animate:
  translateY: 0
  scale: 1
  opacity: 1

transition:
  type: "spring"
  stiffness: 200
  damping: 18
  duration: ~280ms effective
```

### Skip — Card Exiting Right

Adapted from the Tinder-Like Swipe exit variant:

```
exit (skip direction):
  translateX: 120%
  rotate: 12       ← slight clockwise tilt (from Tinder component: rotate: 20)
  opacity: 0

transition:
  duration: 200ms
  ease: "easeIn"
```

### Next — Card Exiting Up

```
exit (next direction):
  translateY: -50px
  scale: 0.96
  opacity: 0

transition:
  duration: 200ms
  ease: "easeIn"
```

### Ghost Card Promotion

When the front card exits, ghost cards promote forward via spring animation:
```
Each ghost card's animate changes:
  top: 0           ← was -10%, now front
  scale: 1         ← was 0.94, now full
  filter: brightness(1)

transition: spring({ stiffness: 170, damping: 26 })
```
This makes the deck feel like a physical stack being drawn from.

### `AnimatePresence` Configuration

```
<AnimatePresence mode="wait">
  {/* key={currentQuestion.id} ensures Framer Motion re-mounts on card change */}
  <motion.div key={currentQuestion?.id ?? 'exhausted'} ...variants>
```

`mode="wait"` ensures exit completes before enter begins — cards never overlap during transition.

### Drag Interaction (Direct from 21st.dev Card Stack)

```
drag="y"
dragConstraints={{ top: 0, bottom: 0 }}
dragElastic={0.7}
onDrag={(_, info) => dragY.set(info.offset.y)}
onDragEnd={(_, info) => {
  const swipeThreshold = 50;
  if (info.offset.y < -swipeThreshold || info.velocity.y < -500) {
    // swipe up → next card
  }
  dragY.set(0);
}}
whileDrag={{ scale: 1.02, cursor: 'grabbing', zIndex: 99 }}
```

### Reduced Motion Fallback

When `prefers-reduced-motion: reduce`:
- All `translateX`, `translateY`, `rotate`, `scale` values → `0` / `1`
- Only opacity animates: `0 → 1` enter (150ms), `1 → 0` exit (150ms)
- `rotateX` tilt on drag: disabled entirely
- Ghost card stacking: still rendered but all at same visual position (no offset/scale difference)

---

## 5. Haptic Feedback

| Action | Call | Pattern | Feel |
|--------|------|---------|------|
| Tap level card | `navigator.vibrate(8)` | Single short | Light confirmation |
| Draw next card | `navigator.vibrate(8)` | Single short | Card deal feeling |
| Skip card | `navigator.vibrate([15, 0, 15])` | Double pulse | Dismissal gesture |
| Exhausted card appears | `navigator.vibrate([20, 50, 20])` | Heavy pause heavy | Milestone moment |
| Tap "Keep going" | `navigator.vibrate(8)` | Single short | Light confirmation |

iOS Safari silently no-ops `navigator.vibrate` — haptics degrade gracefully to nothing.

---

## 6. Microcopy

### App Identity (name TBD per PRD §13)

| Element | Copy |
|---------|------|
| App name | [TBD] |
| Tagline | Questions you were too scared to ask. |

### Level Select

| Element | Copy |
|---------|------|
| Casual name | CASUAL |
| Casual tagline | Warm-up. No pressure. |
| Casual sub-label | Preferences · Opinions · Easy stuff |
| Catching Feelings name | CATCHING FEELINGS |
| Catching Feelings tagline | Getting real. |
| Catching Feelings sub-label | Feelings · Firsts · Things unsaid |
| Exposed name | EXPOSED |
| Exposed tagline | The brave tier. |
| Exposed sub-label | Deep stuff. A little flirty. |

### Card Screen

| Element | Copy |
|---------|------|
| Back button | ← Levels |
| Skip button | skip |
| Next button | next card → |
| Card counter | {n} / 50 |
| Card counter (all seen) | all seen |

### Exhausted Screen

| Element | Copy |
|---------|------|
| Headline | you've seen them all. |
| Sub-copy | Reshuffling the deck — everything's fair game again. |
| CTA | keep going → |

### Edge States

| Scenario | Copy |
|----------|------|
| localStorage unavailable | Keep playing — we'll remember what we can. |
| Data error (no questions) | Something went sideways. Try picking your level again. |

---

## 7. Accessibility

### Contrast

All primary pairings meet WCAG AA (4.5:1). Card text on card background is AAA (~18:1). Muted text (#94A3B8 on #0F172A, 3.8:1) is only used for non-essential secondary labels at 16px+.

### Touch Targets

| Element | Min tap area |
|---------|-------------|
| Level cards | Full card surface (~96px min-height, full width) |
| "Next card" button | 52px height, ~60% width |
| "Skip" button | 52px height, ~35% width |
| "← Levels" back button | 44×44px padded hit area |
| "Keep going" button | 52px height, full-width |

### Focus States

- 2px solid ring, 2px offset, on all interactive elements
- Focus ring color: `#E11D48` (rose) as universal focus color — distinct from all level colors
- Never `outline: none` without a replacement
- Tab order: Back → Skip → Next (question region is read-only, skipped in tab order)

### Screen Reader Annotations

| Element | Annotation |
|---------|-----------|
| Level card (Casual) | `aria-label="Play Casual level — warm-up questions, low stakes"` |
| Level card (Catching Feelings) | `aria-label="Play Catching Feelings level — emotional depth questions"` |
| Level card (Exposed) | `aria-label="Play Exposed level — deepest tier, lightly flirty"` |
| Question card region | `role="region"` + `aria-live="polite"` |
| Ghost cards | `aria-hidden="true"` |
| Skip button | `aria-label="Skip this question"` |
| Next button | `aria-label="Draw next question"` |
| Back button | `aria-label="Return to level select"` |
| Card counter | `aria-label="Question {n} of 50"` |
| Progress dots | `aria-hidden="true"` |
| SVG grid background | `aria-hidden="true"` |
| Emoji background | `aria-hidden="true"` |
| Exhausted card region | `aria-live="polite"` |

### Dynamic Text Scaling

- Minimum font size: 14px — never triggers iOS auto-zoom
- No `user-scalable=no` in viewport meta
- Cards expand to fit — question text never clips or truncates at any text size

---

## 8. Component-to-21st.dev Source Mapping

| This app's component | 21st.dev inspiration source | Key borrowed pattern |
|---------------------|----------------------------|---------------------|
| `QuestionCard` stack | Card Stack (`stack-card`) | `stiffness:170, damping:26`; brightness dimming; spring promotion |
| Card drag gesture | Card Stack + Tinder-Like Swipe | `dragElastic:0.7`; `useMotionValue`+`useTransform` rotateX |
| Skip exit animation | Tinder-Like Swipe | `translateX(120%) + rotate(12deg)` exit |
| `EmojiBackground` float | Geometric (`ElegantShape`) | `y:[0,N,0], repeat:Infinity, ease:"easeInOut"` with per-element duration |
| SVG grid background | Card Stack + Stack Card | SVG `<pattern>` grid at opacity 0.08 |
| Progress dots | Card Stack dot indicator | Active=`w-8` pill, inactive=`w-1.5` dot, spring width transition |
| Level card glow aura | Gradient Selector (`GradientSelector`) | Radial gradient behind interactive tile |
| "Next card" button | Shiny Button + Button Shiny | Layered gradient layers + `inset` glow shadow |
| Ghost card stack visual | Card Stack | `top:-N%, scale:1-i*0.06, filter:brightness()` |
