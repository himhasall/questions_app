# Implementation Plan

**References:** PRD.md, UI_UX_DESIGN.md, APP_FLOW.md, TRD.md, BACKEND_SCHEMA.md
**Stack:** Vite + React + TypeScript + Tailwind CSS + Framer Motion → Vercel
**Constraint:** v1 scope only. See "What's intentionally not in v1" section at the end.

---

## Phase Overview

| # | Phase | Dependency | Key deliverable |
|---|-------|-----------|----------------|
| 1 | Project scaffold & routing | None | Running shell, all routes navigable |
| 2 | Static question bank | Phase 1 | All 150 questions typed and importable |
| 3 | Card UI without animation | Phases 1–2 | Full visual UI, static and functional |
| 4 | Animations & haptics | Phase 3 | Card transitions, emoji float, haptic calls |
| 5 | localStorage seen-state | Phases 2–4 | Cross-session question tracking |
| 6 | Level-exhausted reshuffle | Phase 5 | Complete seen/reset cycle works end-to-end |
| 7 | Polish pass | Phase 6 | Microcopy, accessibility, motion-reduced |
| 8 | Vercel deploy & PWA manifest | Phase 7 | Live URL, installable |

Each phase must be fully verified before the next begins. Phases are designed to be shippable checkpoints — after Phase 3, a functional (if unanimated) demo exists.

---

## Phase 1: Project Scaffold & Routing

### Deliverables

- Vite + React + TypeScript project initialized
- Tailwind CSS configured and generating styles
- Framer Motion installed
- React Router v6 configured with all four routes
- Google Fonts (`Fredoka`, `Nunito`) loaded in `index.html` via preconnect + stylesheet
- Tailwind config extended with custom color tokens matching UI_UX_DESIGN.md color table
- Two stub screen components: `Landing.tsx` and `CardScreen.tsx` (render placeholder `<div>` text)
- `vercel.json` with SPA rewrite rule present in repo root
- TypeScript strict mode enabled

### Files created or modified

```
package.json
vite.config.ts
tailwind.config.ts        ← extend colors with custom tokens
tsconfig.json             ← strict: true
index.html                ← meta tags, font preconnect, manifest link
src/main.tsx
src/App.tsx               ← BrowserRouter + 4 Routes
src/screens/Landing.tsx   ← stub
src/screens/CardScreen.tsx ← stub
src/styles/globals.css    ← @tailwind directives + CSS custom property declarations
vercel.json
```

### Definition of done

- `npm run dev` starts without errors or TypeScript warnings
- Browser shows stub text at `/`, `/play/casual`, `/play/catching-feelings`, `/play/exposed`
- Browser back button from a `/play/*` route returns to `/`
- `npm run typecheck` exits clean (zero errors)
- Google Fonts load: DevTools Network tab shows Fredoka and Nunito downloaded

---

## Phase 2: Static Question Bank

### Deliverables

- `src/types/index.ts` with `Level`, `Question`, `AppLocalState`, `SeenQuestionsState` type definitions, and `STORAGE_KEY`, `CURRENT_SCHEMA_VERSION`, `QUESTIONS_PER_LEVEL`, `LEVELS` constants
- `src/data/questions.ts` containing all 150 questions as a typed `Question[]`, with stable IDs (`casual_001`–`casual_050`, `catching-feelings_001`–`catching-feelings_050`, `exposed_001`–`exposed_050`)
- Exported helper: `getQuestionsByLevel(level: Level): Question[]`

### Files created or modified

```
src/types/index.ts        ← new
src/data/questions.ts     ← new (150 entries)
```

### Dependency

Phase 1 (TypeScript environment must exist).

### Definition of done

- `getQuestionsByLevel('casual')` returns exactly 50 items
- `getQuestionsByLevel('catching-feelings')` returns exactly 50 items
- `getQuestionsByLevel('exposed')` returns exactly 50 items
- All IDs are unique across the full 150-question array (verify with a Set check)
- `npm run typecheck` exits clean
- No question text is empty (`''`)

---

## Phase 3: Card UI Without Animation

### Deliverables

- `Landing.tsx` renders 3 `LevelCard` components, each styled per UI_UX_DESIGN.md, navigating to the correct `/play/:level` route on tap
- `CardScreen.tsx` renders:
  - Header bar with back button ("← Levels") and level badge chip
  - `QuestionCard` showing a hardcoded first question (logic wired in Phase 5)
  - `ActionButtons` with functional-looking Skip and Next buttons (no state wiring yet)
  - `CardCounter` rendering "1 / 50" as a placeholder
- `EmojiBackground` renders static emoji at correct positions and opacity (no float animation yet)
- All Tailwind color tokens applied correctly: each level uses its surface/primary/border colors
- `globals.css` defines CSS custom properties (`--bg-app`, `--bg-card`, etc.)
- Neubrutalism card styling: correct border width, border-radius, box-shadow offset, Fredoka question text, Nunito label text
- Level color accent stripe on the left edge of the question card

### Files created or modified

```
src/screens/Landing.tsx          ← full implementation (static)
src/screens/CardScreen.tsx       ← full implementation (static, hardcoded question)
src/components/EmojiBackground/index.tsx  ← new (static, no animation)
src/components/LevelCard/index.tsx        ← new
src/components/QuestionCard/index.tsx     ← new
src/components/ExhaustedCard/index.tsx    ← new (stub for exhausted state)
src/components/ActionButtons/index.tsx    ← new
src/components/CardCounter/index.tsx      ← new
src/styles/globals.css                    ← CSS custom properties, focus ring styles
tailwind.config.ts                        ← fontFamily: Fredoka, Nunito
```

### Dependency

Phases 1 and 2.

### Definition of done

- Navigate to `/` → see 3 styled level cards with correct level-specific colors
- Tap a level card → navigate to `/play/casual` (or respective route)
- Card screen shows: correct level badge color, question card with left accent stripe, question text in Fredoka, "← Levels" button, Skip + Next buttons
- Tap "← Levels" → return to `/`
- Emoji background is visible at correct low opacity
- All above verified at 375px viewport width (smallest common phone)
- All above verified at 430px viewport width (iPhone Pro Max)
- No horizontal scroll on any screen
- `npm run typecheck` exits clean

---

## Phase 4: Animations & Haptics

### Deliverables

- `AnimatePresence` wrapping the card area in `CardScreen.tsx`; `QuestionCard` and `ExhaustedCard` both rendered as `motion.div` with enter/exit variants
- Card **draw** animation: `translateY(40px) scale(0.96) opacity:0` → `translateY(0) scale(1) opacity:1`, 280ms ease-out
- Card **next** animation: exit `translateY(-40px) opacity:0`, 200ms ease-in
- Card **skip** animation: exit `translateX(120%) opacity:0`, 200ms ease-in
- `exitDirection` state in `CardScreen` controls which exit variant is used (up vs right)
- `isAnimating` flag blocks re-tapping during transition
- Emoji background float: CSS `@keyframes` loop, each emoji assigned a random duration (6–10s) and offset to start at different points in the cycle
- `prefers-reduced-motion` media query: all translate-based animations resolve to opacity-only crossfade (exit 150ms, enter 150ms)
- Haptic calls wired:
  - Level card tap: `navigator.vibrate(8)`
  - Next card: `navigator.vibrate(8)`
  - Skip: `navigator.vibrate([15, 0, 15])`
  - Exhausted card appears: `navigator.vibrate([20, 50, 20])`
  - Keep going: `navigator.vibrate(8)`
- Scale press feedback on level cards (`whileTap={{ scale: 0.97 }}` in Framer Motion)

### Files created or modified

```
src/screens/CardScreen.tsx        ← AnimatePresence, motion variants, exitDirection, isAnimating, haptics
src/screens/Landing.tsx           ← whileTap scale on LevelCard, haptic on tap
src/components/QuestionCard/index.tsx  ← wrapped in motion.div with variants
src/components/ExhaustedCard/index.tsx ← wrapped in motion.div with variants
src/components/EmojiBackground/index.tsx ← float animation via CSS class
src/styles/globals.css            ← @keyframes emojiFloat, prefers-reduced-motion rules
```

### Dependency

Phase 3 (static UI must exist before animating it).

### Definition of done

- Tap "next card": current card exits upward, new card enters from below
- Tap "skip": current card exits to the right, new card enters from below
- Animations feel smooth at 60fps on a mid-range Android device (test in Chrome DevTools throttled CPU)
- Emoji gently floats at different rates across each emoji
- Enable "Reduce Motion" in macOS/iOS Accessibility → animations become opacity fades only, no position change
- `navigator.vibrate` calls verified in Chrome DevTools (no errors; actual vibration confirmed on Android device)
- `npm run typecheck` exits clean

---

## Phase 5: localStorage Seen-State

### Deliverables

- `src/hooks/useSeenState.ts` implementing:
  - On mount: reads `datingApp_v1` from localStorage; initializes fresh state if absent; handles corrupt/missing data gracefully
  - `getSeenIds(level)` → `string[]`
  - `markSeen(level, id)` → writes updated state to localStorage
  - `resetLevel(level)` → clears seen IDs for one level, writes to localStorage
  - Schema version check: migrates if `version < CURRENT_SCHEMA_VERSION`
- `src/hooks/useDeck.ts` implementing:
  - On mount: calls `getSeenIds(level)`, filters question bank, shuffles remaining → `unseenQueue`
  - `drawNext()`: pops from `unseenQueue`, calls `markSeen`, returns `Question | null`
  - Returns `null` when `unseenQueue` is empty (signals exhaustion to caller)
- `CardScreen.tsx` fully wired to `useDeck`:
  - `currentQuestion` initialized from `drawNext()` on mount
  - "Next card" button: calls `drawNext()`, updates `currentQuestion`, handles `null` (sets `cardPhase` to `'exhausted'`)
  - "Skip" button: same as Next (no behavioral difference in Phase 5 — exhaustion handling added in Phase 6)
- `CardCounter` wired to real seen count: `seenIds.length` for the active level

### Files created or modified

```
src/hooks/useSeenState.ts     ← new
src/hooks/useDeck.ts          ← new
src/screens/CardScreen.tsx    ← wired to useDeck hook
src/components/CardCounter/index.tsx ← receives real count prop
```

### Dependency

Phases 2, 3, 4.

### Definition of done

- Play 5 Casual cards in a session
- Close browser tab entirely
- Reopen app, pick Casual → the 5 seen cards do NOT appear again
- Check DevTools → Application → localStorage → `datingApp_v1` → `seenQuestions.casual` shows exactly the 5 seen IDs
- Card counter shows correct number
- No question appears twice in a single session
- `npm run typecheck` exits clean

---

## Phase 6: Level-Exhausted Reshuffle

### Deliverables

- `useDeck.ts` returns `null` from `drawNext()` when `unseenQueue` is empty
- `CardScreen.tsx` handles `null` return: sets `cardPhase = 'exhausted'`
- `ExhaustedCard` component renders (it was a stub in Phase 3)
- "Keep going" button in `ExhaustedCard` calls `resetLevel(level)` (via a prop/callback), rebuilds `unseenQueue` with all 50 shuffled, draws first question, sets `cardPhase = 'question'`
- `ActionButtons` hidden (renders `null`) when `cardPhase === 'exhausted'`
- Heavy haptic fires when exhausted card appears: `navigator.vibrate([20, 50, 20])`
- Exhausted card uses the identical draw enter animation as question cards

### Files created or modified

```
src/hooks/useDeck.ts              ← exhaustion detection, reset-and-rebuild function
src/screens/CardScreen.tsx        ← cardPhase switching, ExhaustedCard integration
src/components/ExhaustedCard/index.tsx ← full implementation (was stub)
src/components/ActionButtons/index.tsx ← hidden={cardPhase === 'exhausted'}
```

### Dependency

Phase 5.

### Definition of done

**Manual test to avoid waiting through 50 questions:**
1. Open DevTools → Application → localStorage → `datingApp_v1`
2. Set `seenQuestions.casual` to an array of 49 question IDs (casual_001 through casual_049)
3. Reload app, pick Casual → one question appears (casual_050)
4. Tap "next card" → exhausted card appears with correct copy
5. Heavy haptic fires (verify on device)
6. Tap "keep going" → fresh question appears (from reshuffled deck)
7. Check localStorage: `seenQuestions.casual` reset to `[]` then immediately has the newly drawn question's ID
8. Verify seen-state for other levels untouched
9. `npm run typecheck` exits clean

---

## Phase 7: Polish Pass

### Deliverables

**Emoji background:**
- Correct emoji set per level: Casual, Catching Feelings, Exposed each use their designated set from UI_UX_DESIGN.md §3
- Landing screen uses mixed set (sample from each level)
- Positions derived deterministically per level (seeded pseudo-random, not `Math.random()` — so layout is consistent between visits)
- Float animation speed variation per emoji (individual CSS animation-duration between 6s and 10s)

**Microcopy:**
- All user-facing strings updated to final copy per UI_UX_DESIGN.md §6 (level names, taglines, sub-labels, button text, exhausted copy)
- App name placeholder updated to final name once decided (PRD §13 open question — use placeholder until resolved)

**Accessibility:**
- `aria-label` on every interactive element (per UI_UX_DESIGN.md §7)
- `role="region"` + `aria-live="polite"` on the question card area
- `aria-hidden="true"` on `EmojiBackground`
- Focus ring styles verified on all interactive elements (2px visible ring on keyboard focus)
- Tab order verified: Back → Skip → Next (card region is non-interactive, skipped by tab)
- `CardCounter` aria-label: `"Question {n} of 50"`
- Level card aria-labels include level description

**Motion:**
- Final check: all CSS animations and Framer Motion variants tested with "Reduce Motion" OS setting
- Float animation disabled completely under reduced motion (not just slowed)

**Contrast audit:**
- Run DevTools Accessibility panel color contrast check on all text/background combinations
- Confirm all pass WCAG AA minimum (4.5:1 for normal text, 3:1 for large text/UI components)

**Touch targets:**
- Verify all interactive elements at 44×44px minimum on 375px viewport
- Back button padding confirmed to hit 44×44px even with text label

**Final visual QA at multiple sizes:**
- 375px (iPhone SE)
- 390px (iPhone 14)
- 430px (iPhone 14 Pro Max)
- 360px (common Android)
- 414px (large Android)

### Files modified

```
src/components/EmojiBackground/index.tsx    ← level emoji sets, seeded positions, animation tuning
src/screens/Landing.tsx                     ← final microcopy
src/screens/CardScreen.tsx                  ← aria attributes, final microcopy
src/components/LevelCard/index.tsx          ← aria-label
src/components/QuestionCard/index.tsx       ← aria-live region
src/components/ExhaustedCard/index.tsx      ← final microcopy, aria
src/components/ActionButtons/index.tsx      ← aria-labels on buttons
src/components/CardCounter/index.tsx        ← aria-label
src/styles/globals.css                      ← focus ring polish, reduced-motion final rules
```

### Dependency

Phase 6 (all functionality must be complete before polish).

### Definition of done

- Lighthouse Accessibility score ≥ 90 on both Landing and Card Screen
- Tab through entire app using keyboard only — every interactive element reachable and clearly focused
- "Reduce Motion" on → all card transitions become fades, emoji static
- Screen reader (iOS VoiceOver or macOS VoiceOver) announces new questions when card changes
- All level emoji sets correct per spec
- Emoji positions consistent across page reloads for the same level
- Zero horizontal scroll at any tested viewport width

---

## Phase 8: Vercel Deploy & PWA Manifest

### Deliverables

- `public/manifest.json` complete: name, short_name, description, start_url, display, background_color, theme_color, orientation, icons array
- PWA icons at 192×192 and 512×512 in `public/icons/` (PNG, maskable)
- `vite-plugin-pwa` installed and configured in `vite.config.ts` (or equivalent manual service worker), precaching all built assets
- Meta tags in `index.html` for iOS PWA support: `apple-mobile-web-app-capable`, status bar style, apple-touch-icon, theme-color
- GitHub repository connected to Vercel project
- Automatic deploy on push to `main` confirmed
- Live URL tested on real iOS Safari and Android Chrome

### Files created or modified

```
public/manifest.json          ← new
public/icons/icon-192.png     ← new (design asset)
public/icons/icon-512.png     ← new (design asset)
index.html                    ← PWA meta tags (may already be partially present from Phase 1)
vite.config.ts                ← vite-plugin-pwa configuration
package.json                  ← vite-plugin-pwa dependency
vercel.json                   ← already present from Phase 1
```

### Dependency

Phase 7 (deploy the polished version, not a mid-build state).

### Definition of done

- `npm run build && npm run preview` → app works correctly from the production build
- Push to `main` → Vercel deploys automatically (check Vercel dashboard)
- Live URL accessible
- **iOS Safari test:** Visit live URL → Share → Add to Home Screen → icon appears → tap icon → app opens without browser chrome (standalone mode)
- **Android Chrome test:** Visit live URL → install prompt appears (or use browser menu → Add to Home Screen) → app opens standalone
- **Offline test (Android Chrome):** Install PWA, enable airplane mode, open app → app loads and works (all 150 questions available offline)
- Full session E2E on real device: open → pick level → draw 3 cards → skip 1 → go back → different level → draw 3 → close → reopen → seen-state persisted

---

## What's Intentionally Not in v1

Pulled directly from PRD Section 5 (Non-goals). These are not oversights — they are deliberate deferments pending validation from real-world use.

| Excluded feature | Reason deferred |
|-----------------|----------------|
| User accounts / login / pairing | No cross-device need; personal-use validation build only |
| Cross-device sync between partners | Requires accounts and a real backend |
| Multiplayer mechanics (private-swipe, simultaneous reveal) | Requires accounts, pairing, and a real-time layer |
| Daily prompts, streaks, engagement loops | Contradicts the "no pressure" product identity |
| Custom user-written questions | Moderation complexity; content standards enforcement |
| Favoriting, saving, or sharing individual questions | No backend to save to; sharing belongs in a future version |
| Analytics or usage telemetry | Deliberately not tracking v1 — personal validation only |
| Premium tiers or paywalls | No monetization model decided |
| Native iOS/Android app or App Store distribution | PWA is sufficient for personal-use validation |
| Additional question modes (fights, post-conflict, anniversary, long-distance) | Validate the three v1 levels first |
| Question content beyond Casual / Catching Feelings / Exposed | Out of scope by PRD definition |

These will be reconsidered only after the v1 has been used in real life at least twice and the success criteria in PRD §11 are met.
