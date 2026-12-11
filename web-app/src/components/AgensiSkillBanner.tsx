'use client';

import { ArrowUpRight, Check, Copy, Terminal } from 'lucide-react';
import { useState } from 'react';

const CLI_SNIPPET = `npx tsx scripts/audit-seo.ts page.html --format markdown
npx tsx scripts/generate-schema.ts --type Product --input templates/product.schema.json --html`;

export function AgensiSkillBanner() {
  const [copiedCli, setCopiedCli] = useState(false);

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

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <a
              href="https://agensi.io"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-950 bg-teal-400 hover:bg-teal-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Get the AI Agent Skill on Agensi
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <span className="text-xs text-slate-400">
              Includes SKILL.md · audit-seo.ts · generate-schema.ts · 4 JSON-LD templates
            </span>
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
    </section>
  );
}
