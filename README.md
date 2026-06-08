# Focus Reset AI

A low-stimulation digital detox app that uses AI to generate personalised mindfulness activity plans based on your current mood and overstimulation level.

## Setup

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- An [OpenAI API key](https://platform.openai.com/api-keys)

### Install

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd focus-reset-ai

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
# Then open .env and replace the placeholder with your real OpenAI API key:
#   OPENAI_API_KEY=sk-...
```

### Run in development

```bash
npm run dev
```

The app will be available at `http://localhost:5173` by default.

### Run tests

```bash
npm run test
```

Runs the full Vitest test suite (unit + property-based tests via fast-check).

### Build for production

```bash
npm run build
```

Output is placed in the `dist/` folder and can be served by any static host.

## Project structure

```
src/
  types.ts          — shared TypeScript interfaces and enums
  validation.ts     — check-in form validation
  planParser.ts     — AI response parser and validator
  planUtils.ts      — plan utility helpers
  formatTime.ts     — MM:SS time formatter
  timer.ts          — drift-free countdown timer
  audio.ts          — transition audio cue
  stateMachine.ts   — app state store and transitions
  main.ts           — root entry point / screen router
  screens/          — per-screen UI renderers
public/
  assets/
    transition.mp3  — audio cue played between activities
api/
  ai-plan.ts        — server-side proxy for /api/ai-plan
  ai-summary.ts     — server-side proxy for /api/ai-summary
```

## Environment variables

| Variable         | Description                          |
|------------------|--------------------------------------|
| `OPENAI_API_KEY` | Your OpenAI API key (kept server-side, never exposed to the browser) |
