'use client';

import { useState } from 'react';
import { ArrowUpRight, Braces, ScanSearch } from 'lucide-react';
import { AgensiSkillBanner } from '@/components/AgensiSkillBanner';
import { SchemaGeneratorWorkspace } from '@/components/SchemaGeneratorWorkspace';
import { SeoAuditWorkspace } from '@/components/SeoAuditWorkspace';

type ActiveTab = 'audit' | 'schema';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('audit');

  return (
    <div className="min-h-screen flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-[1320px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            SearchLens
          </a>

          {/* Zone 2: Clean single-line text nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setActiveTab('audit')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'audit' ? 'text-slate-900 underline underline-offset-8 decoration-2 decoration-teal-700' : ''
              }`}
            >
              SEO Audit
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('schema')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'schema' ? 'text-slate-900 underline underline-offset-8 decoration-2 decoration-teal-700' : ''
              }`}
            >
              Schema Generator
            </button>
            <a
              href="#agensi-skill"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Agensi Skill
            </a>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <a
              href="#agensi-skill"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Get the AI Agent Skill on Agensi
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-[1320px] w-full mx-auto px-6 py-10">
        {/* Hero Intro & Workspace Mode Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-teal-700">
              Technical SEO Audit &amp; Structured Data Studio
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
              Inspect on-page HTML signals and ship valid JSON-LD in seconds.
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              Paste raw HTML or enter page metadata to score titles, descriptions, headings,
              image alt attributes, and canonicals from 0 to 100—then build Rich Results schema.
            </p>
          </div>

          <div
            className="inline-flex items-center p-1 bg-slate-200/70 rounded-xl shrink-0 self-start md:self-auto"
            role="tablist"
            aria-label="Workspace tool switch"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'audit'}
              onClick={() => setActiveTab('audit')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'audit'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ScanSearch className="w-4 h-4" aria-hidden="true" />
              SEO Audit
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'schema'}
              onClick={() => setActiveTab('schema')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'schema'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Braces className="w-4 h-4" aria-hidden="true" />
              JSON-LD Schema
            </button>
          </div>
        </div>

        {/* Active Workspace */}
        <div className="mt-8">
          {activeTab === 'audit' ? <SeoAuditWorkspace /> : <SchemaGeneratorWorkspace />}
        </div>

        {/* Agensi Skill CTA Section */}
        <AgensiSkillBanner />
      </main>

      <footer className="border-t border-slate-200 bg-white mt-16">
        <div className="max-w-[1320px] mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>SearchLens · Technical SEO Audit &amp; Schema.org JSON-LD Generator</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('audit')}
              className="hover:text-slate-900 cursor-pointer"
            >
              SEO Audit
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('schema')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Schema Generator
            </button>
            <a
              href="https://agensi.io"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900"
            >
              Agensi Marketplace
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
