# Technical SEO Audit & Schema Generator (Agensi Skill)

A deterministic, zero-API-key AI Agent Skill built with Node.js, TypeScript, and `cheerio` for technical SEO auditing and Schema.org JSON-LD generation.

## Folder Structure

```text
agensi-skill/
├── SKILL.md                          # Agent instructions + YAML frontmatter
├── package.json                      # Minimal dependencies (cheerio + tsx)
├── tsconfig.json
├── README.md
├── scripts/
│   ├── audit-seo.ts                  # HTML parser, 0-100 scorer, JSON/Markdown output
│   └── generate-schema.ts            # JSON-LD generator (Article, Product, LocalBusiness, FAQPage)
├── templates/
│   ├── seo-report-template.md        # Structured report format
│   ├── article.schema.json
│   ├── product.schema.json
│   ├── local-business.schema.json
│   └── faq-page.schema.json
└── examples/
    ├── sample-page.html              # Example HTML input
    └── sample-audit-output.json      # Example JSON audit output
```

## Quick Start

```bash
cd agensi-skill
npm install

# Run SEO audit on the sample HTML file
npm run example:audit

# Output a formatted Markdown report
npm run example:markdown

# Generate a Product JSON-LD script block
npx tsx scripts/generate-schema.ts --type Product --input templates/product.schema.json --html
```

## Packaging for Agensi.io

Create a `.zip` archive containing the `agensi-skill/` directory (ensuring `SKILL.md` is at the archive root or folder root as required by Agensi):

```bash
cd agensi-skill
zip -r ../technical-seo-schema-auditor.zip . -x "node_modules/*"
```

Upload `technical-seo-schema-auditor.zip` directly to **Agensi.io**.
