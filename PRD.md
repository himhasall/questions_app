# Product Requirements Document

**Project codename:** TBD
**Document type:** PRD (product scope only — UI and tech specs are separate documents)
**Version:** v1.0 — MVP
**Status:** Draft

---

## 1. Overview

A shared-screen card-deck web app for new couples and situationships. Two people sit together with one phone, pick a level, and draw question cards to ask each other. The app's purpose is to act as a *social excuse* — it gives users permission to ask vulnerable, flirty, or hard-to-broach questions by letting "the app" be the one asking, not them.

The product is positioned as a **utility tool with a gamified surface**: it should feel fun and low-stakes to open, but the underlying job it does is helping shy partners deepen intimacy faster than they would on their own.

---

## 2. Problem

New couples and people in situationships frequently want to ask each other questions — about feelings, expectations, the relationship's direction, attraction, fears — but don't, because:

- They're worried it'll come across wrong, be too intense, or kill the vibe.
- They don't know if the other person is ready for that conversation.
- Asking the question *itself* feels like exposing something about themselves.
- There's no socially natural opening for "let's talk about deep things now."

Existing solutions (card decks, generic question apps, "365 questions for couples" lists) treat this as a *content* problem — give people more questions. But the real problem is **permission**. Users don't lack questions; they lack a frictionless excuse to ask them.

When two people are sitting together with nothing to do, the default action is doomscrolling on separate phones. There is no easy, in-the-moment activity that turns dead time into connection time.

---

## 3. Target user

**Primary:** New couples (roughly 0–18 months in) and people in situationships who:

- See each other in person regularly (weekly+)
- Are still in the discovery phase of the relationship
- Self-identify as shy, conflict-avoidant, or "bad at deep conversations"
- Skew Gen-Z in language, aesthetic, and humor
- Are comfortable with digital products as part of their dating life

**Secondary (not designed for, but won't be excluded):** Established couples who want to rekindle, friends doing it ironically, long-distance couples on video call.

**Not the target:** Couples in crisis, therapy-replacement seekers, users looking for explicit sexual content, group/party game players.

---

## 4. Core insight

The app is **the excuse, not the content**. The question being on a card means neither partner has to own having brought it up. This is the entire psychological mechanism. Every product decision should reinforce that the *app* is asking, not the person holding the phone.

---

## 5. Goals and non-goals

### Goals

- Help two people in the same physical space have a deeper conversation than they would have had without the app.
- Make vulnerable questions feel *easy* to bring up.
- Be usable in under 10 seconds from open to first card.
- Feel like a game while functioning as a relationship tool.
- Ship a v1 that one couple (the builder and their partner) can use in real life as a real test.

### Non-goals (v1)

- User accounts, login, or pairing flows.
- Cross-device sync between partners.
- Multiplayer / both-phones mechanics (e.g., private-swipe reveals).
- Daily prompts, streaks, or engagement loops.
- Custom user-written questions.
- Favoriting, saving, or sharing questions.
- Analytics or telemetry on which questions are played.
- Premium tiers, paywalls, or monetization.
- Native mobile apps or app store distribution.
- Question content beyond the three defined levels (e.g., no "fights," "post-breakup," "anniversary" modes).

These are deliberately deferred until real usage data justifies them.

---

## 6. User flow (happy path)

1. User opens the app on one phone with their partner present.
2. User sees a landing screen with the three levels presented as selectable options.
3. User picks a level.
4. A question card is shown.
5. The two users discuss the question out loud.
6. User taps/swipes to draw the next question — or taps skip if the current one doesn't land.
7. Loop continues for as long as the couple wants.
8. User closes the app whenever they're done. No sign-off, no save, no commitment.

A session has no defined length. The app does not push users to continue, complete, or return.

---

## 7. Levels

The question bank is divided into three explicit, user-selected tiers:

### Casual
**Vibe:** Warm-up. Fun. Low stakes.
**Job:** Lower the guard. Get the couple talking and laughing before the heavier stuff.
**Examples of topic territory:** preferences, opinions, light personal trivia, playful hypotheticals.

### Catching Feelings
**Vibe:** Soft vulnerability. The "we're getting real now" tier.
**Job:** Open up emotional depth. Bring up things partners genuinely want to know but wouldn't lead a conversation with.
**Examples of topic territory:** feelings about the relationship, formative experiences, fears, hopes, things normally left unsaid.

### Exposed
**Vibe:** Deepest tier with a flirty edge. The "blush" tier.
**Job:** Surface the things users were most scared to bring up — both emotionally raw and lightly suggestive.
**Examples of topic territory:** intense vulnerability, desire, attraction, what the partner means to the user, soft physical/sensual themes.
**Ceiling:** PG-13 leaning toward R. Flirty and warm, never explicit. Roughly 80% emotional, 20% flirty.

### Rules across levels

- Each level contains exactly **50 questions** at launch (150 total).
- Levels are user-selected, not auto-progressed. The user always picks the tier.
- Users can switch levels mid-session.

---

## 8. Question handling

- The app must remember which questions a user has already seen, per level.
- A question that has been seen is not shown again until that level's pool is exhausted.
- When a level's pool is exhausted, the app reshuffles and informs the user briefly that they've seen everything in this tier before continuing.
- Skipped questions count as seen for the current cycle (to avoid the same skipped question reappearing immediately).
- Seen-state is persisted across sessions, not just within one sitting.
- Seen-state lives on the device. There is no cross-device memory in v1.

---

## 9. Core interactions

The user must be able to:

- Choose a level from the landing screen.
- Advance to the next question.
- Skip a question they don't want to engage with.
- Return to the level-select screen at any point during a session.

The user must *not* be required to:

- Sign up, log in, or identify themselves.
- Pair with their partner's device.
- Complete a session of any defined length.
- Rate, save, or react to questions.

---

## 10. Content principles

These guide question writing, both at launch and for future additions:

1. **Universal phrasing.** No assumptions about gender, sexual orientation, relationship structure, or who initiates what.
2. **Curiosity over judgment.** Questions invite reflection; they don't trap or test.
3. **Two-sided.** Every question should feel answerable and interesting for both partners, not just one.
4. **In-character with level.** A Casual question should never feel heavier than its tier; an Exposed question should never feel safer than its tier.
5. **No therapy voice.** The app is a game with depth, not a counseling tool. Phrasing stays conversational, never clinical.
6. **No filler.** A question must earn its slot. "What's your favorite color?" is filler. "What's a color that reminds you of us?" is not.
7. **Flirty, never explicit.** The Exposed tier suggests heat; it does not describe it.

---

## 11. Success criteria for v1

The MVP is considered successful if:

- The builder and their partner can use the app together at least twice in real life without abandoning it mid-session.
- They report having had at least one conversation, prompted by the app, that they would not have had otherwise.
- The app does not feel like work to open or use.
- No critical bugs prevent a complete session (open → pick level → draw → skip → continue → close).

Quantitative metrics (DAU, retention, etc.) are intentionally not part of v1 success. This is a personal-use validation build before any growth thinking.

---

## 12. Future considerations (not in scope for v1)

Listed only so they're documented somewhere — none of these are commitments.

- A private-swipe mode for couples who want the "both tap to reveal" mechanic (would require accounts/pairing).
- Saved/favorite questions.
- Themed expansion decks (e.g., long-distance, post-conflict, anniversary).
- A "session" mode with a guided arc through all three levels.
- Light personalization (couple name, anniversary date) for flavor.
- Sharing a question to a partner via text/social if they're not in the same room.

These are revisited only after the v1 has been used and validated.

---

## 13. Open questions

To be resolved before or during build:

- Project name and brand voice — still TBD.
- Final question bank — draft v1 written; awaiting review and rewrites.
- Whether "skip" should have any limit per session (current default: unlimited).
- Whether the level-exhausted reshuffle notice is a modal, a toast, or silent. (This crosses into UI territory and will be resolved in the design doc.)

---

*End of PRD.*
