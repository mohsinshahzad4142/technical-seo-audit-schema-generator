import { ArrowUpRight, Check, ChevronDown, ChevronUp, Copy, Terminal } from 'lucide-react';
import { useState } from 'react';

const CLI_SNIPPET = `npx tsx scripts/audit-seo.ts examples/sample-page.html --format markdown
npx tsx scripts/generate-schema.ts --type Product --input templates/product.schema.json --html`;

const SKILL_STRUCTURE = `agensi-skill/
├── SKILL.md                          # YAML frontmatter + agent instructions
├── package.json                      # cheerio + tsx (no paid API keys)
├── scripts/
│   ├── audit-seo.ts                  # Checks title, meta, H1/H2, alt, canonical -> 0-100 JSON
│   └── generate-schema.ts            # JSON-LD for Article, Product, LocalBusiness, FAQPage
├── templates/
│   ├── seo-report-template.md
│   ├── article.schema.json
│   ├── product.schema.json
│   ├── local-business.schema.json
│   └── faq-page.schema.json
└── examples/
    ├── sample-page.html
    └── sample-audit-output.json`;

export function AgensiSkillBanner() {
  const [copiedCli, setCopiedCli] = useState(false);
  const [showFiles, setShowFiles] = useState(false);

  function copyCli() {
    navigator.clipboard.writeText(CLI_SNIPPET);
    setCopiedCli(true);
    window.setTimeout(() => setCopiedCli(false), 1800);
  }

  return (
    <section
      id="agensi-skill"
      className="mt-16 bg-slate-900 text-white rounded-2xl border border-slate-800 p-8 lg:p-10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7">
          <p className="text-xs font-medium text-teal-400">
            Agensi AI Agent Skill · Node.js + TypeScript + Cheerio
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-balance">
            Run this exact Technical SEO &amp; Schema engine inside your AI coding agent.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
            Package the deterministic CLI scripts, Markdown report templates, and Schema.org JSON-LD
            generators directly into your agent workflow. Zero external paid API keys required.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="https://agensi.io"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-950 bg-teal-400 hover:bg-teal-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Get the AI Agent Skill on Agensi
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => setShowFiles((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {showFiles ? 'Hide Skill Structure' : 'Inspect Skill Package'}
              {showFiles ? (
                <ChevronUp className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
            <span className="inline-flex items-center gap-2 font-mono text-xs text-slate-300">
              <Terminal className="w-3.5 h-3.5 text-teal-400" aria-hidden="true" />
              agensi-skill CLI
            </span>
            <button
              type="button"
              onClick={copyCli}
              className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              {copiedCli ? (
                <Check className="w-3.5 h-3.5 text-teal-400" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {copiedCli ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="p-4 font-mono text-xs leading-relaxed text-slate-200 overflow-x-auto">
            <code>{CLI_SNIPPET}</code>
          </pre>
        </div>
      </div>

      {showFiles && (
        <div className="mt-8 pt-6 border-t border-slate-800 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <p className="text-xs font-medium text-slate-400 mb-2">
              Bundled Folder Layout (Ready for Agensi.io .zip upload)
            </p>
            <pre className="p-4 bg-slate-950 border border-slate-800 rounded-xl font-mono text-xs leading-relaxed text-slate-200 overflow-x-auto">
              <code>{SKILL_STRUCTURE}</code>
            </pre>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 mb-2">
              Packaging &amp; Vercel Portfolio Deployment
            </p>
            <pre className="p-4 bg-slate-950 border border-slate-800 rounded-xl font-mono text-xs leading-relaxed text-slate-200 overflow-x-auto">
              <code>{`# 1. Package agensi-skill/ for Agensi.io upload
cd agensi-skill && npm install
zip -r ../technical-seo-schema-auditor.zip . -x "node_modules/*"

# 2. Deploy Next.js portfolio web-app/ to Vercel
cd ../web-app && npm install
npx vercel --prod`}</code>
            </pre>
          </div>
        </div>
      )}
    </section>
  );
}
