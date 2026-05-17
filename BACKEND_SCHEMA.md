# Local Data Model

> **This app has no backend in v1. This document describes the local data model only.**
>
> All persistence is via browser `localStorage`. There is no server, no database, no user account system, no sync, and no network requests at runtime. Everything described here lives on the user's device.

**References:** PRD.md §8 (question handling), TRD.md §5 (question bank), APP_FLOW.md (state persistence)

---

## localStorage Keys

The app uses a single namespaced key to avoid collisions with other apps and to make versioning and full-reset operations trivial:

| Key | Value type | Purpose |
|-----|-----------|---------|
| `datingApp_v1` | JSON string | Root object containing all persisted app state |

Using one root key means the entire app state can be read, written, and cleared in a single operation. Multiple keys per concern would complicate schema migration.

---

## Root Object Shape

```typescript
interface AppLocalState {
  version: number;              // Schema version integer (currently: 1)
  seenQuestions: SeenQuestionsState;
}

interface SeenQuestionsState {
  casual: string[];             // Array of seen question IDs for Casual level
  'catching-feelings': string[]; // Array of seen question IDs for Catching Feelings
  exposed: string[];            // Array of seen question IDs for Exposed level
}
```

### Example stored value

```json
{
  "version": 1,
  "seenQuestions": {
    "casual": ["casual_001", "casual_007", "casual_023", "casual_041"],
    "catching-feelings": [],
    "exposed": ["exposed_012"]
  }
}
```

### Initial state (first app open, no prior localStorage)

```json
{
  "version": 1,
  "seenQuestions": {
    "casual": [],
    "catching-feelings": [],
    "exposed": []
  }
}
```

---

## Question Bank Schema

The question bank is **not** stored in `localStorage`. It is a static asset bundled into the app at build time, living in `src/data/questions.ts`.

```typescript
// src/types/index.ts

export type Level = 'casual' | 'catching-feelings' | 'exposed';

export interface Question {
  id: string;     // Stable unique identifier. Format: "{level}_{nnn}"
                  // Examples: "casual_001", "catching-feelings_027", "exposed_050"
  level: Level;
  text: string;   // The full question text rendered on the card.
                  // No markdown, no formatting — plain string only.
}
```

### ID format rules

- IDs are lowercase with hyphens matching the Level type (e.g., `catching-feelings_001` not `catchingFeelings_001`)
- Zero-padded 3-digit number suffix (001–050)
- IDs are **stable** — they must not change between releases, since they serve as the seen-state keys
- If a question is removed, its ID is retired (never reused)
- If a question's text is edited, its ID stays the same (the seen-state correctly treats it as the "same" question)

### Question counts per level

| Level | ID prefix | Count (v1) |
|-------|-----------|-----------|
| Casual | `casual_001`–`casual_050` | 50 |
| Catching Feelings | `catching-feelings_001`–`catching-feelings_050` | 50 |
| Exposed | `exposed_001`–`exposed_050` | 50 |
| **Total** | | **150** |

---

## Seen-State Logic

### Deriving the unseen pool at session start

```
Input:
  allQuestions: Question[]          ← 50 questions for the level (from questions.ts)
  seenIds: string[]                 ← from localStorage seenQuestions[level]

Algorithm:
  unseenPool = allQuestions.filter(q => !seenIds.includes(q.id))
  unseenQueue = fisherYatesShuffle(unseenPool)   ← random order, in-memory only

Output:
  unseenQueue: Question[]           ← ready to draw from
```

The shuffle is applied fresh on every session start. The order from a previous session is never preserved — this is intentional. Re-entering the same level mid-evening starts with a freshly randomized order of remaining unseen questions.

### Marking a question as seen

```
Input:
  level: Level
  questionId: string

Algorithm:
  state = readFromLocalStorage('datingApp_v1')
  state.seenQuestions[level].push(questionId)
  writeToLocalStorage('datingApp_v1', state)
```

Marking happens at the moment of **draw** (when the question appears on screen), not at the moment of dismissal. This is correct behavior for both "next" and "skip" actions — the question was shown regardless of how it was dismissed.

### Detecting pool exhaustion

```
// After attempting to draw next question:
unseenQueue.length === 0

// Alternatively, from localStorage alone:
seenQuestions[level].length >= QUESTIONS_PER_LEVEL  // where QUESTIONS_PER_LEVEL = 50
```

In practice, `unseenQueue.length === 0` is the runtime check used in `useDeck.ts`. The localStorage count provides a secondary confirmation.

### Reshuffle on exhaustion

```
Input:
  level: Level

Algorithm:
  state = readFromLocalStorage('datingApp_v1')
  state.seenQuestions[level] = []              ← reset seen list for this level
  writeToLocalStorage('datingApp_v1', state)

  unseenQueue = fisherYatesShuffle(allQuestions(level))  ← fresh shuffle of all 50
```

The reshuffle is immediate and total. No subset reshuffling, no "protected" questions. After a reshuffle, all 50 questions are equally available again.

---

## `useSeenState` Hook Interface

```typescript
interface UseSeenStateReturn {
  getSeenIds: (level: Level) => string[];
  markSeen: (level: Level, id: string) => void;
  resetLevel: (level: Level) => void;
}
```

The hook encapsulates all localStorage reads and writes. No other part of the app touches `localStorage` directly.

### Error handling

If `localStorage` is unavailable (e.g., private browsing mode with storage blocked, storage quota exceeded):
- `getSeenIds` returns `[]` (all questions treated as unseen — graceful degradation)
- `markSeen` and `resetLevel` are no-ops (silently fail)
- The app remains fully functional for the current session; seen-state just won't persist

The user-facing copy for this scenario (per UI_UX_DESIGN.md): "Keep playing — we'll remember what we can."

---

## Schema Migration

The `version` field in the root object is the migration guard. Migration logic runs once on app startup, before any other state access.

### Migration algorithm

```
On app initialization:
  raw = localStorage.getItem('datingApp_v1')

  if raw is null:
    → Initialize fresh state (version: 1, empty seen arrays)
    → Write to localStorage
    → Done

  state = JSON.parse(raw)

  if state.version < CURRENT_VERSION:
    → Run migration chain: v1→v2, v2→v3, etc. (as needed)
    → Write migrated state to localStorage
    → Done

  if state.version === CURRENT_VERSION:
    → Use as-is
    → Done

  if state.version > CURRENT_VERSION:
    → Unexpected (downgrade scenario). Treat as corrupt.
    → Re-initialize with fresh state (data loss acknowledged — better than crash)
```

### v1 baseline (no migration needed)

v1 is the initial schema. No migration function is required for v1 → v1.

### Migration note for future schema changes

**Scenario: question IDs change across releases**

If questions are rewritten and renumbered (IDs change), seen IDs in localStorage no longer match question IDs in the bundle. The seen list is effectively corrupt. The safest v2 migration in this case:
1. Clear `seenQuestions` for all levels (`[]`).
2. Show a brief one-time toast on next open: "We updated the question bank — your progress reset."

Attempting to map old IDs to new IDs is fragile and not worth the complexity for a 50-question-per-level deck. A full reset is the correct call.

**Scenario: adding a new level**

If v2 adds a fourth level (e.g., `post-conflict`), the migration adds the new key to `seenQuestions` with an empty array. Existing seen data for the three v1 levels is untouched.

```typescript
// Example v1→v2 migration for a new level
function migrateV1toV2(state: V1AppLocalState): V2AppLocalState {
  return {
    version: 2,
    seenQuestions: {
      ...state.seenQuestions,
      'post-conflict': [],    // ← new level, starts empty
    },
  };
}
```

---

## Constants

```typescript
export const STORAGE_KEY = 'datingApp_v1';
export const CURRENT_SCHEMA_VERSION = 1;
export const QUESTIONS_PER_LEVEL = 50;
export const LEVELS: Level[] = ['casual', 'catching-feelings', 'exposed'];
```

These are defined once in `src/types/index.ts` and imported wherever needed. No magic numbers in application logic.
