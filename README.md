# TypingSpeed

A typing speed test that runs in the browser. Pick 15, 30, 60 or 120 seconds, type the words shown, and see your speed, accuracy and consistency.

**Demo:** https://typingspeed-sujeet.vercel.app

## Features

- Live speed, accuracy and error count while you type
- On-screen keyboard that highlights the next key
- Results with raw speed, peak speed and consistency
- History with averages and a personal best, and a speed trend on the home page
- Light and dark themes
- No account and no server: results stay in your browser, with a JSON backup you can export and import

## How it is built

- **Angular 22** with standalone components, signals and pages that load on demand
- **NgRx Signal Store** for the state that screens share: the running test, the history and the settings (`src/app/store/`)
- **A scoring engine without Angular** (`src/app/core/typing-engine/`): pure functions that receive the time as an argument, so tests can check every case exactly
- **Angular Material** for controls and **Tailwind CSS** for layout

The product and design documents are in `docs/`. They describe more than the first version includes. `CLAUDE.md` holds the instructions for the coding agent and says which document wins where they disagree.

## Run it locally

Needs Node.js 22.22.3 or later in the 22 line, 24.15 or later in the 24 line, or 26 and later.

```bash
npm ci
npm start
```

Open http://localhost:4200.

## Tests

```bash
npm test
```

The unit tests cover every line of the scoring engine. The screens have no unit tests yet.
