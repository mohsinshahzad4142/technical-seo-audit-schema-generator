'use client';

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileCode2,
  Globe,
  Play,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';
import { HTML_PRESETS } from '@/lib/sample-presets';
import {
  auditHtmlInBrowser,
  buildHtmlFromPageDetails,
  formatMarkdownReport,
  type PageDetailsInput,
  type SeoAuditReport,
} from '@/lib/seo-audit';
import { ScoreGauge } from '@/components/ScoreGauge';

type InputMode = 'html' | 'details';
type StatusFilter = 'all' | 'critical' | 'warning' | 'pass';

const INITIAL_DETAILS: PageDetailsInput = {
  url: 'https://example.com/guides/technical-seo',
  title: 'Technical SEO Audit Guide for Modern Web Applications',
  metaDescription:
    'Learn how to optimize title tags, meta descriptions, canonical links, heading structure, and JSON-LD structured data for higher organic visibility.',
  h1: 'Complete Technical SEO Audit Guide',
  h2s: 'Metadata & SERP Snippets\nHeading Hierarchy & Accessibility\nCanonicalization & Structured Data',
  canonicalUrl: 'https://example.com/guides/technical-seo',
  totalImages: 4,
  imagesWithAlt: 3,
  hasViewport: true,
  hasLang: true,
  hasOgTags: true,
  hasJsonLd: false,
};

export function SeoAuditWorkspace() {
  const [inputMode, setInputMode] = useState<InputMode>('html');
  const [htmlInput, setHtmlInput] = useState<string>(HTML_PRESETS[0].html);
  const [pageDetails, setPageDetails] = useState<PageDetailsInput>(INITIAL_DETAILS);
  const [urlInput, setUrlInput] = useState<string>('');
  const [urlError, setUrlError] = useState<string | null>(null);
  const [isFetchingUrl, setIsFetchingUrl] = useState<boolean>(false);
  const [remoteReport, setRemoteReport] = useState<SeoAuditReport | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const report = useMemo<SeoAuditReport>(() => {
    if (remoteReport) return remoteReport;
    if (inputMode === 'details') {
      const synthesizedHtml = buildHtmlFromPageDetails(pageDetails);
      return auditHtmlInBrowser(synthesizedHtml, pageDetails.url || 'page-details');
    }
    return auditHtmlInBrowser(htmlInput, 'pasted-html');
  }, [htmlInput, inputMode, pageDetails, remoteReport]);

  const filteredChecks = useMemo(() => {
    if (statusFilter === 'all') return report.checks;
    return report.checks.filter((c) => c.status === statusFilter);
  }, [report.checks, statusFilter]);

  async function handleFetchUrl(e: React.FormEvent) {
    e.preventDefault();
    const target = urlInput.trim();
    if (!target) return;

    setUrlError(null);
    setIsFetchingUrl(true);
    try {
      const response = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: target }),
      });
      const payload = (await response.json()) as SeoAuditReport & { error?: string };
      if (!response.ok) {
        setUrlError(payload.error || 'Could not fetch and audit URL.');
      } else {
        setRemoteReport(payload);
      }
    } catch {
      setUrlError('Network error while contacting the audit API. Paste raw HTML directly below.');
    } finally {
      setIsFetchingUrl(false);
    }
  }

  function handleCopy(text: string, id: string) {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  }

  function handleDownloadMarkdown() {
    const markdown = formatMarkdownReport(report);
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'technical-seo-audit-report.md';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Column: Input Controls */}
      <div className="lg:col-span-5 flex flex-col gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">Audit Input</h2>
            <div
              className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
              role="tablist"
              aria-label="Audit input mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={inputMode === 'html'}
                onClick={() => {
                  setRemoteReport(null);
                  setInputMode('html');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  inputMode === 'html'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileCode2 className="w-3.5 h-3.5" aria-hidden="true" />
                Paste HTML
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={inputMode === 'details'}
                onClick={() => {
                  setRemoteReport(null);
                  setInputMode('details');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  inputMode === 'details'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                Page Details
              </button>
            </div>
          </div>

          {/* Optional live URL fetch bar */}
          <form onSubmit={handleFetchUrl} className="mt-4">
            <label htmlFor="url-audit-input" className="block text-xs font-medium text-slate-600 mb-1.5">
              Optional: Fetch live URL HTML via server route
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <Globe
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="url-audit-input"
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full h-10 pl-9 pr-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-700"
                />
              </div>
              <button
                type="submit"
                disabled={isFetchingUrl || !urlInput.trim()}
                className="h-10 px-4 inline-flex items-center gap-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                {isFetchingUrl ? 'Fetching...' : 'Fetch'}
              </button>
            </div>
            {urlError && <p className="mt-2 text-xs text-red-600">{urlError}</p>}
            {remoteReport && (
              <div className="mt-2 flex items-center justify-between text-xs text-teal-700">
                <span className="truncate">Auditing fetched URL: {remoteReport.source}</span>
                <button
                  type="button"
                  onClick={() => setRemoteReport(null)}
                  className="font-medium underline ml-2 shrink-0 cursor-pointer"
                >
                  Reset to editor
                </button>
              </div>
            )}
          </form>

          {inputMode === 'html' ? (
            <div className="mt-5">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-medium text-slate-600">Sample Presets</span>
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  {htmlInput.length.toLocaleString()} chars
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {HTML_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setRemoteReport(null);
                      setHtmlInput(preset.html);
                    }}
                    className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <label htmlFor="html-source-editor" className="sr-only">
                Paste HTML source code
              </label>
              <textarea
                id="html-source-editor"
                value={htmlInput}
                onChange={(e) => {
                  setRemoteReport(null);
                  setHtmlInput(e.target.value);
                }}
                spellCheck={false}
                rows={18}
                placeholder="Paste full <!doctype html> document here..."
                className="w-full p-3.5 font-mono text-xs leading-relaxed bg-slate-950 text-slate-100 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/30 resize-y"
              />
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="detail-title" className="font-medium text-slate-700">
                    Document Title
                  </label>
                  <span className="font-mono text-slate-500 tabular-nums">
                    {pageDetails.title.length}/60 chars
                  </span>
                </div>
                <input
                  id="detail-title"
                  type="text"
                  value={pageDetails.title}
                  onChange={(e) => setPageDetails({ ...pageDetails, title: e.target.value })}
                  className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="detail-meta" className="font-medium text-slate-700">
                    Meta Description
                  </label>
                  <span className="font-mono text-slate-500 tabular-nums">
                    {pageDetails.metaDescription.length}/160 chars
                  </span>
                </div>
                <textarea
                  id="detail-meta"
                  rows={3}
                  value={pageDetails.metaDescription}
                  onChange={(e) =>
                    setPageDetails({ ...pageDetails, metaDescription: e.target.value })
                  }
                  className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                />
              </div>

              <div>
                <label htmlFor="detail-h1" className="block text-xs font-medium text-slate-700 mb-1">
                  Primary H1 Heading
                </label>
                <input
                  id="detail-h1"
                  type="text"
                  value={pageDetails.h1}
                  onChange={(e) => setPageDetails({ ...pageDetails, h1: e.target.value })}
                  className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                />
              </div>

              <div>
                <label htmlFor="detail-h2s" className="block text-xs font-medium text-slate-700 mb-1">
                  H2 Subheadings (one per line)
                </label>
                <textarea
                  id="detail-h2s"
                  rows={3}
                  value={pageDetails.h2s}
                  onChange={(e) => setPageDetails({ ...pageDetails, h2s: e.target.value })}
                  className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                />
              </div>

              <div>
                <label htmlFor="detail-canonical" className="block text-xs font-medium text-slate-700 mb-1">
                  Canonical URL
                </label>
                <input
                  id="detail-canonical"
                  type="url"
                  value={pageDetails.canonicalUrl}
                  onChange={(e) => setPageDetails({ ...pageDetails, canonicalUrl: e.target.value })}
                  className="w-full h-10 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="detail-img-total" className="block text-xs font-medium text-slate-700 mb-1">
                    Total Images
                  </label>
                  <input
                    id="detail-img-total"
                    type="number"
                    min={0}
                    value={pageDetails.totalImages}
                    onChange={(e) =>
                      setPageDetails({
                        ...pageDetails,
                        totalImages: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full h-10 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="detail-img-alt" className="block text-xs font-medium text-slate-700 mb-1">
                    Images With Alt
                  </label>
                  <input
                    id="detail-img-alt"
                    type="number"
                    min={0}
                    max={pageDetails.totalImages}
                    value={pageDetails.imagesWithAlt}
                    onChange={(e) =>
                      setPageDetails({
                        ...pageDetails,
                        imagesWithAlt: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full h-10 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 text-xs text-slate-700">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pageDetails.hasLang}
                    onChange={(e) => setPageDetails({ ...pageDetails, hasLang: e.target.checked })}
                    className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                  />
                  html[lang] present
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pageDetails.hasViewport}
                    onChange={(e) => setPageDetails({ ...pageDetails, hasViewport: e.target.checked })}
                    className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                  />
                  Viewport meta tag
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pageDetails.hasOgTags}
                    onChange={(e) => setPageDetails({ ...pageDetails, hasOgTags: e.target.checked })}
                    className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                  />
                  Open Graph tags
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pageDetails.hasJsonLd}
                    onChange={(e) => setPageDetails({ ...pageDetails, hasJsonLd: e.target.checked })}
                    className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                  />
                  JSON-LD schema block
                </label>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Live Audit Score & Fix Diagnostics */}
      <div className="lg:col-span-7 flex flex-col gap-6">
        <ScoreGauge
          score={report.score}
          grade={report.grade}
          passed={report.summary.passed}
          warnings={report.summary.warnings}
          critical={report.summary.critical}
          wordCount={report.summary.wordCount}
        />

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-slate-200">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(['all', 'critical', 'warning', 'pass'] as StatusFilter[]).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setStatusFilter(filter)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors capitalize whitespace-nowrap shrink-0 cursor-pointer ${
                    statusFilter === filter
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {filter === 'all' ? `All (${report.checks.length})` : filter}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy(JSON.stringify(report, null, 2), 'report-json')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedId === 'report-json' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {copiedId === 'report-json' ? 'Copied JSON' : 'Copy JSON'}
              </button>
              <button
                type="button"
                onClick={handleDownloadMarkdown}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                Export MD
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredChecks.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No audit checks match the selected filter.
              </div>
            ) : (
              filteredChecks.map((check) => {
                const statusMeta =
                  check.status === 'pass'
                    ? {
                        icon: CheckCircle2,
                        label: 'Pass',
                        color: 'text-emerald-700',
                      }
                    : check.status === 'warning'
                      ? {
                          icon: AlertTriangle,
                          label: 'Warning',
                          color: 'text-amber-700',
                        }
                      : {
                          icon: XCircle,
                          label: 'Critical',
                          color: 'text-red-700',
                        };

                const StatusIcon = statusMeta.icon;

                return (
                  <div key={check.id} className="p-5 hover:bg-slate-50/70 transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span>{check.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className={`inline-flex items-center gap-1 font-medium ${statusMeta.color}`}>
                            <StatusIcon className="w-3.5 h-3.5" aria-hidden="true" />
                            {statusMeta.label}
                          </span>
                        </div>
                        <h3 className="mt-1 text-sm font-semibold text-slate-900">{check.label}</h3>
                        <p className="mt-1 text-sm text-slate-600">{check.detail}</p>
                        {check.status !== 'pass' && (
                          <p className="mt-1.5 text-xs font-medium text-slate-700">
                            Fix: {check.recommendation}
                          </p>
                        )}
                      </div>

                      <div className="text-right shrink-0">
                        <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                          {check.score}/{check.maxScore}
                        </span>
                        <p className="mt-0.5 font-mono text-xs text-slate-500 max-w-[180px] truncate">
                          {check.currentValue}
                        </p>
                      </div>
                    </div>

                    {check.fixSnippet && (
                      <div className="mt-3 flex items-start justify-between gap-3 p-3 bg-slate-950 text-slate-100 rounded-lg">
                        <pre className="font-mono text-xs overflow-x-auto whitespace-pre-wrap break-all">
                          {check.fixSnippet}
                        </pre>
                        <button
                          type="button"
                          onClick={() => handleCopy(check.fixSnippet!, check.id)}
                          aria-label={`Copy fix snippet for ${check.label}`}
                          className="p-1.5 text-slate-400 hover:text-white rounded transition-colors shrink-0 cursor-pointer"
                        >
                          {copiedId === check.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
