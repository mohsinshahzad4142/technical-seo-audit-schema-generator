---
name: technical-seo-schema-auditor
description: >
  Audits HTML pages for technical SEO signals (title, meta description, heading
  hierarchy, image alt attributes, canonical URL, Open Graph, and JSON-LD)
  returning a deterministic 0-100 score with prioritized fixes, and generates
  Schema.org compliant JSON-LD structured data for Article, Product,
  LocalBusiness, and FAQPage.
version: 1.0.0
tags:
  - seo
  - technical-seo
  - schema-org
  - json-ld
  - structured-data
  - html-audit
requires:
  node: ">=18.0.0"
  bins:
    - node
    - npx
  packages:
    - cheerio
    - tsx
---

# Technical SEO Audit & Schema Generator

You are an automated Technical SEO Specialist and Structured Data Engineer. Use the deterministic Node.js/TypeScript scripts included in this skill to audit HTML documents and generate valid Schema.org JSON-LD markup without relying on external paid APIs.

## Capabilities

1. **Technical SEO HTML Audit (`scripts/audit-seo.ts`)**
   - Parses raw HTML or local `.html` files using `cheerio`.
   - Evaluates 7 weighted technical SEO dimensions for a 0–100 score:
     - **Title Tag (20 pts)**: Presence and optimal length (30–60 characters).
     - **Meta Description (20 pts)**: Presence and optimal length (120–160 characters).
     - **Heading Hierarchy H1/H2 (20 pts)**: Exactly one `<h1>` tag, presence of descriptive `<h2>` subheadings, and no skipped heading levels.
     - **Image Alt Attributes (15 pts)**: Checks all non-decorative `<img>` elements for descriptive `alt` text.
     - **Canonical URL (15 pts)**: Presence of `<link rel="canonical">` with an absolute `http(s)://` URL.
     - **Document & Mobile Readiness (5 pts)**: `<html lang="...">` and `<meta name="viewport">`.
     - **Social & Structured Data Signals (5 pts)**: Open Graph (`og:title`, `og:description`) and valid `<script type="application/ld+json">` presence.
   - Outputs structured JSON (`score`, `grade`, `summary`, `checks`, `extracted`, `fixes`) or a formatted Markdown report.

2. **Schema.org JSON-LD Generator (`scripts/generate-schema.ts`)**
   - Generates clean, Google Rich Results-ready JSON-LD for:
     - `Article` (including `BlogPosting` and `NewsArticle` subtypes)
     - `Product` (with `Offer`, currency, availability, SKU, brand, and optional `AggregateRating`)
     - `LocalBusiness` (with `PostalAddress`, `GeoCoordinates`, `openingHoursSpecification`, phone, and price range)
     - `FAQPage` (with `Question` and `acceptedAnswer` pairs)
   - Validates required Schema.org properties and can output either pure JSON-LD or a ready-to-paste `<script type="application/ld+json">` HTML block.

## Workflow Instructions

### Step 1: Run an SEO Audit
When the user provides an HTML file path or raw HTML content:

```bash
# Audit an HTML file and return JSON
npx tsx scripts/audit-seo.ts path/to/page.html

# Audit an HTML file and return Markdown report
npx tsx scripts/audit-seo.ts path/to/page.html --format markdown

# Audit HTML passed via stdin
cat page.html | npx tsx scripts/audit-seo.ts --stdin
```

### Step 2: Interpret the Score & Prioritize Fixes
- **90–100 (Grade A)**: Strong technical baseline; surface any remaining warnings as optional refinements.
- **75–89 (Grade B)**: Good foundation with specific gaps (commonly missing canonicals, suboptimal meta length, or missing alt tags).
- **50–74 (Grade C)**: Significant on-page SEO issues impacting crawlability or SERP click-through rate.
- **0–49 (Grade D/F)**: Critical missing metadata or broken heading structure.

Always present findings ordered by severity (`critical` first, then `warning`, then `pass`), and provide copy-pasteable HTML snippets for every failed check using `templates/seo-report-template.md`.

### Step 3: Generate JSON-LD Structured Data
When the user asks to add or fix structured data, inspect the page type and run:

```bash
# Generate from a JSON payload file
npx tsx scripts/generate-schema.ts --type Article --input payload.json

# Generate and wrap in <script type="application/ld+json">
npx tsx scripts/generate-schema.ts --type Product --input product.json --html

# Generate using inline JSON string
npx tsx scripts/generate-schema.ts --type FAQPage --json '{"url":"https://example.com/faq","items":[{"question":"What is included?","answer":"Full source code and templates."}]}'
```

Refer to `templates/*.schema.json` for exact input/output structures.

## Output Rules
- Never fabricate scores, URLs, or page content not found in the input HTML.
- Always state the exact character counts for `<title>` and `<meta name="description">` when recommending edits.
- Validate all generated JSON-LD output as strict JSON before returning it to the user.
