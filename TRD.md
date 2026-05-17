# Technical Requirements Document

**References:** PRD.md, UI_UX_DESIGN.md, APP_FLOW.md
**Status:** v1 scope only

---

## 1. Confirmed Stack

| Layer | Technology | Version target |
|-------|-----------|---------------|
| Bundler | Vite | Latest stable (≥5.x) |
| UI framework | React | 18+ |
| Language | TypeScript | 5.x, strict mode |
| Styling | Tailwind CSS | v3.x |
| Animation | Framer Motion | v11.x |
| Routing | React Router | v6.x |
| Deployment | Vercel | Static site (no serverless functions) |
| Data persistence | Browser `localStorage` | — |

**No backend. No database. No authentication. No runtime API calls.**

All dependencies are client-side. The built output is a set of static files (`index.html` + JS/CSS bundles) served by Vercel's CDN.

---

## 2. Folder Structure

```
project-root/
├── public/
│   ├── favicon.ico
│   ├── manifest.json            # PWA manifest
│   └── icons/
│       ├── icon-192.png         # PWA icon
│       └── icon-512.png         # PWA icon
│
├── src/
│   ├── main.tsx                 # React entry point, mounts <App />
│   ├── App.tsx                  # Router setup, route definitions
│   │
│   ├── data/
│   │   └── questions.ts         # Static question bank (typed TS module, all 150 Qs)
│   │
│   ├── hooks/
│   │   ├── useSeenState.ts      # Read/write seenQuestions in localStorage
│   │   └── useDeck.ts           # Shuffle, draw, exhaustion detection logic
│   │
│   ├── components/
│   │   ├── EmojiBackground/
│   │   │   └── index.tsx        # Floating emoji layer (decorative, aria-hidden)
│   │   ├── LevelCard/
│   │   │   └── index.tsx        # Tappable level card on landing screen
│   │   ├── QuestionCard/
│   │   │   └── index.tsx        # Displays one question; wrapped in motion.div
│   │   ├── ExhaustedCard/
│   │   │   └── index.tsx        # Reshuffle notice card (same frame as QuestionCard)
│   │   ├── ActionButtons/
│   │   │   └── index.tsx        # Skip + Next button row
│   │   └── CardCounter/
│   │       └── index.tsx        # "{n} / 50" display in card footer
│   │
│   ├── screens/
│   │   ├── Landing.tsx          # Level select screen (route: /)
│   │   └── CardScreen.tsx       # Card + exhausted state (route: /play/:level)
│   │
│   ├── types/
│   │   └── index.ts             # Shared TypeScript type definitions
│   │
│   └── styles/
│       └── globals.css          # Tailwind @base/@components/@utilities + CSS custom props
│
├── index.html                   # Vite HTML entry with meta tags + font preconnect
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── vercel.json                  # SPA rewrite rule
└── package.json
```

---

## 3. Component Hierarchy

```
<App>
└── <BrowserRouter>
    ├── <Route path="/" element={<Landing />}>
    │   ├── <EmojiBackground level={null} />
    │   ├── AppHeader (name + tagline — inline, no separate component needed)
    │   ├── <LevelCard level="casual" />
    │   ├── <LevelCard level="catching-feelings" />
    │   └── <LevelCard level="exposed" />
    │
    └── <Route path="/play/:level" element={<CardScreen />}>
        ├── <EmojiBackground level={activeLevel} />
        ├── Header bar (back button + level badge — inline)
        ├── <AnimatePresence mode="wait">
        │   ├── <QuestionCard question={currentQuestion} />   (when cardPhase === 'question')
        │   └── <ExhaustedCard />                             (when cardPhase === 'exhausted')
        └── <ActionButtons
                onSkip={handleSkip}
                onNext={handleNext}
                hidden={cardPhase === 'exhausted'} />
```

**Component responsibility notes:**
- `EmojiBackground` receives the active level as a prop to know which emoji set to render. On landing, it receives `null` and renders a mixed set.
- `AnimatePresence` with `mode="wait"` ensures the exit animation of the outgoing card completes before the enter animation of the incoming card begins. The `key` on each card is the question ID (or a special key for the exhausted card), so Framer Motion correctly identifies when to animate.
- `CardCounter` is rendered inside `QuestionCard` so it stays within the card frame.
- `ActionButtons` takes a `hidden` prop; it renders `null` (not `display: none`) when the exhausted card is active.

---

## 4. State Management

**No external state library.** State is managed via React's built-in hooks (`useState`, `useEffect`) plus a localStorage-backed custom hook. This is justified: the app has one active screen at a time, shallow state, and no cross-component communication beyond what props handle directly.

### In-memory state (React `useState` within `CardScreen`)

| State variable | Type | Purpose |
|---------------|------|---------|
| `currentQuestion` | `Question \| null` | The question currently displayed |
| `cardPhase` | `'question' \| 'exhausted'` | Determines which card to render |
| `unseenQueue` | `Question[]` | Shuffled queue for this session (not persisted) |
| `isAnimating` | `boolean` | Prevents double-tap during card transition |
| `exitDirection` | `'up' \| 'right'` | Tells the exit animation which direction to leave |

### Persistent state (localStorage via `useSeenState`)

See BACKEND_SCHEMA.md for the full data model. The hook exposes:
- `getSeenIds(level: Level): string[]`
- `markSeen(level: Level, id: string): void`
- `resetLevel(level: Level): void`

### Why no Zustand / Jotai / Redux?

The state is shallow, session-local, and contained within one screen component. An external store would add bundle weight (~5–10KB gzip for the smallest option) and abstraction overhead for zero benefit at this scope. If a future version adds cross-component state needs (e.g., a shared couple session), a store can be introduced then.

---

## 5. Question Bank

### Location

`src/data/questions.ts` — a TypeScript module, not a JSON file. A TS module gives compile-time type checking without needing a JSON schema validator or special Vite loader configuration.

### Format

```typescript
// src/types/index.ts (excerpt)
export type Level = 'casual' | 'catching-feelings' | 'exposed';

export interface Question {
  id: string;    // stable identifier, format: "{level}_{nnn}", e.g. "casual_001"
  level: Level;
  text: string;  // the full question text shown on the card
}

// src/data/questions.ts
import type { Question } from '../types';

export const questions: Question[] = [
  { id: 'casual_001', level: 'casual', text: '...' },
  // ... 149 more
];

export function getQuestionsByLevel(level: Level): Question[] {
  return questions.filter(q => q.level === level);
}
```

### Scale

- 150 questions total, ~80–100 characters average per question text
- Estimated module size: ~15KB unminified, ~5–6KB gzip
- Loaded at startup with the main bundle — no lazy loading needed (trivial size)
- IDs are stable and must never be reused after a question is removed

---

## 6. Routing

**Library:** React Router v6 (`react-router-dom`)

**Routes:**
```
/                         → <Landing />
/play/casual              → <CardScreen level="casual" />
/play/catching-feelings   → <CardScreen level="catching-feelings" />
/play/exposed             → <CardScreen level="exposed" />
```

`CardScreen` reads the `:level` param via `useParams()` and validates it against the known `Level` type. An invalid level param redirects to `/`.

**Navigation:**
- `<LevelCard>` uses `useNavigate()` to push to `/play/:level`
- Back button in `CardScreen` uses `useNavigate()` to push to `/`
- Browser back button works naturally (React Router manages the history stack)

---

## 7. Build & Deploy Pipeline

### Local development

```bash
npm install
npm run dev          # Vite dev server on http://localhost:5173, HMR enabled
npm run build        # Production build → dist/
npm run preview      # Preview production build locally
npm run typecheck    # tsc --noEmit (no output, type errors only)
```

### Production build

Vite outputs to `dist/`:
- `dist/index.html`
- `dist/assets/index.[hash].js` (main bundle)
- `dist/assets/index.[hash].css` (Tailwind purged styles)
- `dist/manifest.json` + icons

### Vercel deployment

1. Connect GitHub repository to Vercel project.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Install command: `npm install`
5. No environment variables required.
6. Automatic deploys triggered on every push to `main`.
7. Preview deploys on pull request branches (optional but free on Vercel).

### `vercel.json`

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

This ensures all URL paths (e.g., `/play/casual`) are served `index.html` so React Router can handle routing client-side. Without this, a direct URL to `/play/casual` would 404 on Vercel.

---

## 8. Performance Considerations

### Bundle size targets

| Item | Estimated gzip size |
|------|---------------------|
| React + ReactDOM | ~130KB |
| Framer Motion (tree-shaken) | ~30–40KB |
| React Router | ~12KB |
| Tailwind CSS (purged) | ~5–10KB |
| Question bank data | ~5–6KB |
| App code (screens, hooks, components) | ~10–15KB |
| **Total estimated** | **~192–213KB gzip** |

This is acceptable for a mobile-focused utility app. No heavy media (no images, no video). The primary payload is JS.

**Tree-shaking Framer Motion:** Only import specific named exports (`motion`, `AnimatePresence`) rather than the full default export. Vite's Rollup bundler handles the rest.

### Animation performance

- All card transitions use `transform` (translate, scale) and `opacity` only — no layout-triggering CSS properties (`width`, `height`, `top`, `left`, `margin`)
- Framer Motion applies `will-change: transform` automatically on animating elements
- Emoji background float animation uses CSS `@keyframes` with `transform: translateY()` — GPU-composited, no layout recalculation

### Core Web Vitals targets

| Metric | Target | Why achievable |
|--------|--------|---------------|
| LCP | < 1.5s | No images; text + fonts only |
| CLS | 0 | Fixed card dimensions; no async content causing layout shift |
| INP | < 200ms | All interactions are synchronous React state updates |

### Font loading

- Google Fonts loaded via `<link rel="preconnect" href="https://fonts.googleapis.com">` + stylesheet link in `index.html`
- `font-display: swap` is set by Google Fonts CDN by default — no invisible text while font loads
- Only the weights actually used are requested (400, 500, 600, 700 for Fredoka; 300, 400, 500, 600, 700 for Nunito)

---

## 9. Browser Support

**Primary target:** Mobile browsers, as the use case is one phone between two people.

| Browser | Support level |
|---------|--------------|
| Chrome for Android (v90+) | Full — primary target |
| Safari iOS (v15+) | Full (haptics silently no-op, documented) |
| Chrome for iOS (v90+) | Full |
| Firefox for Android | Full |
| Samsung Internet | Full |
| Desktop Chrome / Edge / Firefox | Full (secondary — not primary use case) |
| Desktop Safari | Full |
| IE / Legacy Edge | Not supported (no polyfills added) |

No IE or legacy browser support. Vite's default build target is `es2020+`, which covers all modern mobile browsers.

---

## 10. PWA / Add-to-Home-Screen Setup

The app is designed to be installable as a Progressive Web App, giving it a native-app feel when added to the home screen (no browser chrome, full-screen experience).

### `public/manifest.json`

```json
{
  "name": "[App Name]",
  "short_name": "[App Name]",
  "description": "Questions you were too scared to ask.",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0F172A",
  "theme_color": "#E11D48",
  "orientation": "portrait",
  "icons": [
    {
      "src": "/icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ]
}
```

### Meta tags in `index.html`

```html
<meta name="theme-color" content="#0F172A" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
<meta name="apple-mobile-web-app-title" content="[App Name]" />
<link rel="apple-touch-icon" href="/icons/icon-192.png" />
<link rel="manifest" href="/manifest.json" />
```

### Service Worker

A minimal service worker to enable offline access (the app has no runtime network requests, so offline is essentially free):

**Recommended approach:** Use `vite-plugin-pwa` for zero-configuration service worker generation. It:
- Generates a service worker that pre-caches all `dist/` assets on install
- Updates the cache on each new deploy
- Handles the `manifest.json` linkage automatically

**Manual alternative:** A hand-written service worker that caches `index.html`, the JS bundle, and CSS bundle on `install`, and serves from cache on `fetch`.

Either approach results in the app loading instantly after first visit, even with no network.

### What "standalone" means for the experience

When installed and opened via home screen shortcut:
- No browser address bar or navigation buttons
- Full-screen on iOS; top status bar remains (respects safe area insets)
- Theme color (`#0F172A`) fills the status bar background on Android
- The app feels native without requiring App Store distribution
