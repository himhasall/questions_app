# App Flow Document

**References:** PRD.md (source of truth), UI_UX_DESIGN.md (screen layouts and visual specs)
**Stack:** Vite + React + Tailwind + Framer Motion (client-side SPA)

---

## Screens

The app has exactly three screen states. There is no login screen, profile screen, settings screen, or history screen.

| ID | Screen | Route | Description |
|----|--------|-------|-------------|
| A | Landing / Level Select | `/` | Entry point; shows the three levels. Also the screen returned to when switching levels. |
| B | Card Screen | `/play/:level` | Active question session for one level. |
| C | Exhausted Card | (in-flow sub-state of B) | Reshuffle notice rendered in the same card frame as a question. Not a separate route. |

---

## State List

```
App state at any moment:

LANDING
└── No session-specific state in memory
    └── localStorage: seenQuestions per level (persisted from prior use)

CARD
├── activeLevel: 'casual' | 'catching-feelings' | 'exposed'
├── currentQuestion: Question | null
├── unseenQueue: Question[]        ← in-memory only, not persisted
├── cardPhase: 'question' | 'exhausted'
└── isAnimating: boolean           ← blocks double-tap during transitions

EXHAUSTED (sub-state of CARD where cardPhase === 'exhausted')
└── Same state shape as CARD; currentQuestion is null
```

---

## Flow Diagram

```
╔══════════════════╗
║   [APP OPENS]    ║
╚══════════════════╝
         │
         ▼
╔══════════════════╗
║  LANDING SCREEN  ║  ← shows 3 level cards
╚══════════════════╝
    │        │         │
    │        │         │
  [tap     [tap      [tap
 Casual]  Catching   Exposed]
    │     Feelings]    │
    └────────┬──────────┘
             │
      [Set activeLevel]
      [Read localStorage seenQuestions[level]]
      [Filter question bank → unseenPool]
      [Shuffle unseenPool → unseenQueue]
      [Draw first question from unseenQueue]
      [Mark question as seen in localStorage]
             │
             ▼
╔═══════════════════════╗
║     CARD SCREEN       ║
║  cardPhase: 'question'║
╚═══════════════════════╝
        │             │             │
        │             │             │
    [tap Next]    [tap Skip]   [tap ← Levels]
        │             │             │
        │             │             ▼
        │             │    ╔════════════════╗
        │             │    ║ LANDING SCREEN ║
        │             │    ╚════════════════╝
        │             │
        └──────┬───────┘
               │
        [Mark current Q as seen]
        [Any unseen Qs left?]
               │
         ┌─────┴──────┐
         │            │
        YES           NO
         │            │
    [Draw next]  [cardPhase = 'exhausted']
         │            │
         ▼            ▼
   ╔══════════╗  ╔═══════════════════════╗
   ║  CARD    ║  ║     CARD SCREEN       ║
   ║ (new Q)  ║  ║  cardPhase:'exhausted'║
   ╚══════════╝  ╚═══════════════════════╝
                          │
                   [tap Keep Going]
                          │
                 [resetLevel(level) in localStorage]
                 [unseenQueue = shuffle(all 50)]
                 [Draw first question]
                 [cardPhase = 'question']
                          │
                          ▼
                    ╔══════════╗
                    ║  CARD    ║
                    ║ (new Q)  ║
                    ╚══════════╝
```

---

## Happy Path (Cold Open → Session End)

1. User opens app on one phone (both partners present in same room).
2. Landing screen appears with three level cards: Casual, Catching Feelings, Exposed.
3. User taps **Casual**.
4. App reads localStorage for Casual seen-IDs (empty on first use), takes all 50 questions, shuffles them, draws question #1.
5. Card screen appears: question #1 displayed, card counter shows "1 / 50".
6. Both partners discuss the question aloud.
7. User taps **next card →**.
8. Question #1 marked seen. Question #2 drawn and displayed. Counter: "2 / 50".
9. Steps 6–8 repeat for as many questions as the couple wants.
10. At any point, user taps **← Levels** to return to landing.
11. User can pick any level from landing — the session for that level resumes where unseen questions remain.
12. User closes app when done. No sign-off required. No save prompt. No completion screen.
13. On next open: landing screen again, with seen-state persisted silently in localStorage.

---

## Edge Cases

### Level Pool Exhausted

**Trigger:** User taps "next card" or "skip" and the unseen queue for the active level is now empty.

**Behavior:**
1. `cardPhase` set to `'exhausted'`.
2. The question card animates out; the exhausted card animates in using the identical draw animation.
3. Skip button is hidden (no question to skip).
4. User sees: "you've seen them all. Reshuffling the deck — everything's fair game again." with a "keep going →" button.
5. User taps "keep going →".
6. `seenQuestions[level]` reset to `[]` in localStorage.
7. All 50 questions for the level shuffled into a new `unseenQueue`.
8. First question drawn and marked seen.
9. `cardPhase` set to `'question'`.
10. New question card animates in.

**Key rule:** The reshuffle notice is a card-frame interstitial, not a modal or toast. It is part of the flow, not an interruption.

---

### Skip Pressed

**Trigger:** User taps "skip" on the current question card.

**Behavior:**
- Skipped question is marked seen (same as "next card" — skipping counts as having drawn and dismissed the card).
- Next unseen question drawn and displayed.
- If skip causes pool exhaustion, the exhausted card appears (same flow as above).
- There is no skip limit. Users may skip every card if they choose.

**Rationale:** Counting skips as seen prevents the same unwanted question from reappearing immediately. It is not a punishment — the question will return in the next reshuffle cycle.

---

### App Reopened Mid-Session

**Trigger:** User closes app (browser tab closed, phone locked, background-killed) while in a card session.

**Behavior on reopen:**
1. App initializes at the Landing screen (no session restoration).
2. localStorage seen-state is intact.
3. If user picks the same level, the `unseenQueue` is reconstructed from the remaining unseen questions and a fresh shuffle is applied.
4. The question that was on screen when the app closed is treated as seen (it was already drawn).

**Rationale for "last shown question counts as seen":** The question was displayed — both partners may have read it. Showing it again as if new would be confusing. Treating it as seen is the simpler and safer default.

**No "resume session" prompt:** v1 has no concept of an in-progress session. Sessions are ephemeral; only the seen list persists.

---

### Returning to Level Select Mid-Deck

**Trigger:** User taps "← Levels" from the card screen.

**Behavior:**
1. Card screen transitions out. Landing screen appears.
2. The question that was on screen is treated as seen (same rule as app-reopen).
3. No confirmation prompt before leaving the deck.
4. User can pick any level from landing.

**Picking the same level from landing:**
- The in-session `unseenQueue` is gone (not persisted).
- On re-entry, the app reconstructs the unseen pool from localStorage (excluding the newly-seen question from step 2) and reshuffles.
- From the user's perspective: they're back in their deck at the next question.

**Picking a different level from landing:**
- New level's unseen pool loaded and shuffled.
- Previous level's seen-state unchanged in localStorage — can return to it later without losing progress.

---

### Switching Levels Without Playing Any Cards

**Trigger:** User opens app, taps a level, immediately taps "← Levels", taps a different level.

**Behavior:**
- First level: no questions drawn → no seen-state changes → not affected.
- New level loads its own unseen pool fresh.
- Clean, no side effects.

---

### Both Levels Exhausted (All Questions in Multiple Levels Seen)

Each level's exhaustion and reshuffle is fully independent. Exhausting Casual does not affect Catching Feelings or Exposed.

---

## State Persistence

### What persists across close-and-reopen

Stored in `localStorage` under key `datingApp_v1`:

| Data | Persists | Type |
|------|----------|------|
| Seen question IDs for Casual | Yes | `string[]` |
| Seen question IDs for Catching Feelings | Yes | `string[]` |
| Seen question IDs for Exposed | Yes | `string[]` |

### What does NOT persist

| Data | Lost on close | Reason |
|------|---------------|--------|
| Current question displayed | Yes | Re-derived on next entry |
| Shuffled deck order for current session | Yes | Reshuffled fresh each entry |
| User's position in deck (which question number) | Yes | Implicit from seen-count |
| `cardPhase` (question vs exhausted) | Yes | Re-derived from seen-count |

### Rationale

The seen list is the minimum necessary persistent state. The deck order is intentionally ephemeral — re-shuffling on each entry means returning to a level feels fresh even within the same evening, not predictable.

---

## Navigation Model

Single-page application with hash or path-based routing:

| URL | Screen |
|-----|--------|
| `/` | Landing |
| `/play/casual` | Card Screen (Casual) |
| `/play/catching-feelings` | Card Screen (Catching Feelings) |
| `/play/exposed` | Card Screen (Exposed) |

**Browser back button behavior:**
- From `/play/:level` → back → `/` (Landing)
- From `/` → back → browser exits app (expected)

**Deep linking:**
- `/play/casual` is a valid deep link — app can be opened directly to a level
- On direct deep-link, the app loads normally (seen-state from localStorage, session starts fresh)

**Vercel SPA routing:**
- `vercel.json` must rewrite all routes to `index.html` so React Router handles client-side routing
