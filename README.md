# Airbnb Voice Concierge — Interactive Prototype

A fully functional, AI-powered voice booking experience for business travelers. Built as part of the Airbnb Business Travel PM assignment.

## Live Demo

[→ Open the live prototype](https://your-project.vercel.app)

## Features

- **Real voice I/O** — Speak to search, compare, and book (Web Speech API)
- **AI-powered NLU** — Natural language understanding via Claude Sonnet (Anthropic API)
- **5 cities, 18 listings** — Austin, SF, NYC, Chicago, Seattle
- **Full booking flow** — Search → Compare → Confirm → Book → Modify/Extend/Cancel
- **Proactive calendar** — Detects upcoming meetings and suggests accommodations
- **Company policy engine** — Auto-filters listings exceeding $200/night cap
- **Mobile responsive** — Companion panel adapts to screen size

## Deploy to Vercel (3 minutes)

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Airbnb Voice Concierge prototype"
gh repo create airbnb-voice-concierge --public --push
```

Or create a repo on github.com and push manually.

### 2. Connect to Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your GitHub repo
3. Vercel auto-detects Vite — no config changes needed
4. Click **Deploy**

### 3. Add the Anthropic API Key (optional but recommended)

This enables AI-powered natural language understanding. Without it, the prototype uses a regex-based fallback parser that still works well.

1. In your Vercel dashboard → Project → **Settings** → **Environment Variables**
2. Add: `ANTHROPIC_API_KEY` = your key
3. Redeploy (Vercel → Deployments → redeploy latest)

### 4. Done!

Your reviewer can now visit `https://your-project.vercel.app` and experience the full prototype.

## Local Development

```bash
npm install
npm run dev
```

For LLM-powered NLU locally, create `.env.local`:
```
ANTHROPIC_API_KEY=your-key-here
```

## Architecture

```
├── api/
│   └── classify.js        # Vercel serverless function (Anthropic API proxy)
├── src/
│   ├── App.jsx             # Full prototype (single-file React app)
│   └── main.jsx            # React entry point
├── public/
│   └── favicon.svg
├── index.html
├── vercel.json             # Vercel deployment config
├── vite.config.js
└── package.json
```

## Tech Stack

- **Frontend:** React 18 + Vite
- **Voice I/O:** Web Speech API (SpeechRecognition + SpeechSynthesis)
- **NLU:** Anthropic Claude Sonnet via serverless proxy
- **Audio visualization:** Web Audio API + Canvas
- **Deployment:** Vercel (serverless functions + static hosting)

## Reviewer Guide

Start by clicking one of the suggested prompts on the landing screen:

1. **"Find me a place in Austin next Tuesday through Thursday"** — Full search → compare → book flow
2. **"Check my calendar for upcoming trips"** — Proactive calendar integration demo
3. **"I need a place near Salesforce Tower in SF"** — Location-aware search

Then try natural follow-ups like:
- "Tell me about the workspace"
- "Does it have parking?"
- "Book the first one" → "Confirm"
- "Extend through the weekend"
- "Show my trip summary"
- "Compare all three"
- "Show me the cheapest"
