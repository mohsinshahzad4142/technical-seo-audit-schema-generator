# Technical SEO Audit & Schema Generator — Web App

A modern Next.js (App Router) + Tailwind CSS portfolio web application for running deterministic technical SEO audits (0–100 score gauge + fix snippets) and generating valid Schema.org JSON-LD structured data (`Article`, `Product`, `LocalBusiness`, `FAQPage`).

## Features

- **Technical SEO Audit Engine**: Inspects `<title>`, `<meta name="description">`, `<h1>`/`<h2>` heading hierarchy, image `alt` coverage, `<link rel="canonical">`, `html[lang]`, viewport, Open Graph tags, and existing JSON-LD blocks.
- **Two Audit Input Modes**: Paste full HTML (with one-click sample presets) or enter Page Details directly for rapid pre-publish metadata checks.
- **0–100 Radial Score Gauge**: Instant visual scoring with semantic status labels (`Pass`, `Warning`, `Critical`), exact character counters, and copyable HTML fix snippets.
- **JSON-LD Schema Generator**: Interactive builders for `Article`, `Product`, `LocalBusiness`, and `FAQPage` with live Schema.org completeness validation and one-click copy.
- **Agensi AI Agent Skill Integration**: Includes a direct callout and preview for the companion `agensi-skill/` package.

## Local Development

```bash
cd web-app
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

1. Push the repository to GitHub/GitLab/Bitbucket and set the **Root Directory** to `web-app`, **or** run directly with the Vercel CLI:

```bash
cd web-app
npx vercel --prod
```

No paid API keys or environment variables are required.
