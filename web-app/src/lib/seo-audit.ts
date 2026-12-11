export type CheckStatus = 'pass' | 'warning' | 'critical';

export interface AuditCheck {
  id: string;
  category: string;
  label: string;
  status: CheckStatus;
  score: number;
  maxScore: number;
  currentValue: string;
  detail: string;
  recommendation: string;
  fixSnippet?: string;
}

export interface AuditFix {
  id: string;
  priority: 'high' | 'medium' | 'low';
  title: string;
  issue: string;
  snippet: string;
}

export interface SeoAuditReport {
  score: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  auditedAt: string;
  source: string;
  summary: {
    passed: number;
    warnings: number;
    critical: number;
    totalChecks: number;
    wordCount: number;
  };
  extracted: {
    title: string | null;
    titleLength: number;
    metaDescription: string | null;
    metaDescriptionLength: number;
    h1Count: number;
    h1Texts: string[];
    h2Count: number;
    h2Texts: string[];
    canonicalUrl: string | null;
    totalImages: number;
    imagesMissingAlt: string[];
    htmlLang: string | null;
    hasViewport: boolean;
    ogTitle: string | null;
    ogDescription: string | null;
    jsonLdCount: number;
    jsonLdTypes: string[];
  };
  checks: AuditCheck[];
  fixes: AuditFix[];
}

export interface PageDetailsInput {
  url: string;
  title: string;
  metaDescription: string;
  h1: string;
  h2s: string;
  canonicalUrl: string;
  totalImages: number;
  imagesWithAlt: number;
  hasViewport: boolean;
  hasLang: boolean;
  hasOgTags: boolean;
  hasJsonLd: boolean;
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function computeGrade(score: number): SeoAuditReport['grade'] {
  if (score >= 90) return 'A';
  if (score >= 75) return 'B';
  if (score >= 60) return 'C';
  if (score >= 40) return 'D';
  return 'F';
}

export function buildHtmlFromPageDetails(details: PageDetailsInput): string {
  const h2Tags = details.h2s
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((heading) => `      <h2>${heading}</h2>\n      <p>Section content describing ${heading}.</p>`)
    .join('\n');

  const safeTotal = Math.max(0, Math.floor(details.totalImages));
  const safeWithAlt = Math.min(safeTotal, Math.max(0, Math.floor(details.imagesWithAlt)));
  const imgTags = Array.from({ length: safeTotal }, (_, i) => {
    const hasAlt = i < safeWithAlt;
    return hasAlt
      ? `      <img src="/assets/image-${i + 1}.jpg" alt="Descriptive asset ${i + 1}" />`
      : `      <img src="/assets/image-${i + 1}.jpg" />`;
  }).join('\n');

  return `<!doctype html>
<html${details.hasLang ? ' lang="en"' : ''}>
  <head>
    <meta charset="UTF-8" />
    ${details.hasViewport ? '<meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    ' : ''}${
      details.title ? `<title>${details.title}</title>\n    ` : ''
    }${
      details.metaDescription
        ? `<meta name="description" content="${details.metaDescription.replace(/"/g, '&quot;')}" />\n    `
        : ''
    }${details.canonicalUrl ? `<link rel="canonical" href="${details.canonicalUrl}" />\n    ` : ''}${
      details.hasOgTags
        ? `<meta property="og:title" content="${(details.title || 'Page Title').replace(/"/g, '&quot;')}" />\n    <meta property="og:description" content="${(details.metaDescription || 'Page summary').replace(/"/g, '&quot;')}" />\n    `
        : ''
    }${
      details.hasJsonLd
        ? `<script type="application/ld+json">\n      {"@context":"https://schema.org","@type":"WebPage","name":"${(details.title || 'WebPage').replace(/"/g, '\\"')}","url":"${details.url || 'https://example.com'}"}\n    </script>`
        : ''
    }
  </head>
  <body>
    <main>
      ${details.h1 ? `<h1>${details.h1}</h1>` : ''}
${imgTags}
${h2Tags}
    </main>
  </body>
</html>`;
}

export function auditHtmlInBrowser(html: string, source = 'pasted-html'): SeoAuditReport {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const checks: AuditCheck[] = [];
  const fixes: AuditFix[] = [];

  // 1. Title Tag (20 pts)
  const titleText = (doc.querySelector('head title')?.textContent || doc.querySelector('title')?.textContent || '').trim();
  const titleLength = titleText.length;

  if (!titleText) {
    checks.push({
      id: 'title-tag',
      category: 'Metadata',
      label: 'Document Title Tag',
      status: 'critical',
      score: 0,
      maxScore: 20,
      currentValue: 'Missing <title>',
      detail: 'No <title> element was found in the document head.',
      recommendation: 'Add a unique, descriptive <title> between 30 and 60 characters.',
      fixSnippet: '<title>Primary Keyword — Concise Value Proposition | Brand</title>',
    });
    fixes.push({
      id: 'fix-title',
      priority: 'high',
      title: 'Add a <title> tag',
      issue: 'Search engines rely on the <title> tag as the primary clickable headline in SERPs.',
      snippet: '<title>Primary Keyword — Concise Value Proposition | Brand</title>',
    });
  } else if (titleLength >= 30 && titleLength <= 60) {
    checks.push({
      id: 'title-tag',
      category: 'Metadata',
      label: 'Document Title Tag',
      status: 'pass',
      score: 20,
      maxScore: 20,
      currentValue: `${titleLength} chars`,
      detail: 'Title length falls squarely in the 30–60 character SERP sweet spot.',
      recommendation: 'No action needed.',
    });
  } else if (titleLength < 30) {
    checks.push({
      id: 'title-tag',
      category: 'Metadata',
      label: 'Document Title Tag',
      status: 'warning',
      score: 12,
      maxScore: 20,
      currentValue: `${titleLength} chars (too short)`,
      detail: `Title is too short (${titleLength} chars). Aim for 30–60 characters to capture intent.`,
      recommendation: 'Expand the title with a secondary modifier or brand name (30–60 chars).',
      fixSnippet: `<title>${titleText} — Complete Guide &amp; Specifications</title>`,
    });
    fixes.push({
      id: 'fix-title-length',
      priority: 'medium',
      title: 'Expand short <title> tag',
      issue: `Current title is ${titleLength} characters (recommended: 30–60).`,
      snippet: `<title>${titleText} — Key Benefit | Brand</title>`,
    });
  } else {
    checks.push({
      id: 'title-tag',
      category: 'Metadata',
      label: 'Document Title Tag',
      status: 'warning',
      score: 14,
      maxScore: 20,
      currentValue: `${titleLength} chars (risk of truncation)`,
      detail: `Title exceeds 60 characters (${titleLength} chars) and may truncate in Google search results.`,
      recommendation: 'Trim the title to 60 characters or fewer while keeping primary keywords first.',
      fixSnippet: `<title>${titleText.slice(0, 57).trimEnd()}</title>`,
    });
    fixes.push({
      id: 'fix-title-truncate',
      priority: 'medium',
      title: 'Shorten <title> under 60 characters',
      issue: `Current title is ${titleLength} characters and risks pixel truncation.`,
      snippet: `<title>${titleText.slice(0, 57).trimEnd()}</title>`,
    });
  }

  // 2. Meta Description (20 pts)
  const metaDesc = (doc.querySelector('meta[name="description"]')?.getAttribute('content') || '').trim();
  const metaDescLength = metaDesc.length;

  if (!metaDesc) {
    checks.push({
      id: 'meta-description',
      category: 'Metadata',
      label: 'Meta Description',
      status: 'critical',
      score: 0,
      maxScore: 20,
      currentValue: 'Missing meta description',
      detail: 'No <meta name="description"> tag found.',
      recommendation: 'Add a compelling 120–160 character summary to improve SERP click-through rate.',
      fixSnippet:
        '<meta name="description" content="Summarize the page value clearly in 120 to 160 characters with a natural primary keyword and call to action." />',
    });
    fixes.push({
      id: 'fix-meta-description',
      priority: 'high',
      title: 'Add a meta description',
      issue: 'Missing <meta name="description"> allows search engines to pull arbitrary body text snippets.',
      snippet:
        '<meta name="description" content="Summarize the page value clearly in 120 to 160 characters with a natural primary keyword and call to action." />',
    });
  } else if (metaDescLength >= 120 && metaDescLength <= 160) {
    checks.push({
      id: 'meta-description',
      category: 'Metadata',
      label: 'Meta Description',
      status: 'pass',
      score: 20,
      maxScore: 20,
      currentValue: `${metaDescLength} chars`,
      detail: 'Meta description length is optimal (120–160 characters).',
      recommendation: 'No action needed.',
    });
  } else if (metaDescLength < 120) {
    checks.push({
      id: 'meta-description',
      category: 'Metadata',
      label: 'Meta Description',
      status: 'warning',
      score: 12,
      maxScore: 20,
      currentValue: `${metaDescLength} chars (brief)`,
      detail: `Meta description is brief (${metaDescLength} chars; ideal is 120–160).`,
      recommendation: 'Add concrete benefits or differentiators to reach 120–160 characters.',
      fixSnippet: `<meta name="description" content="${metaDesc} Learn features, pricing, and technical specs." />`,
    });
    fixes.push({
      id: 'fix-meta-desc-short',
      priority: 'low',
      title: 'Expand meta description',
      issue: `Description is ${metaDescLength} characters; expanding to 120–160 characters improves SERP footprint.`,
      snippet: `<meta name="description" content="${metaDesc} Explore specifications, benchmarks, and implementation steps." />`,
    });
  } else {
    checks.push({
      id: 'meta-description',
      category: 'Metadata',
      label: 'Meta Description',
      status: 'warning',
      score: 14,
      maxScore: 20,
      currentValue: `${metaDescLength} chars (long)`,
      detail: `Meta description is ${metaDescLength} characters and will likely truncate past 160 chars.`,
      recommendation: 'Tighten copy to 150–160 characters so the core CTA remains visible.',
      fixSnippet: `<meta name="description" content="${metaDesc.slice(0, 155).trimEnd()}." />`,
    });
    fixes.push({
      id: 'fix-meta-desc-long',
      priority: 'low',
      title: 'Trim meta description under 160 characters',
      issue: `Description is ${metaDescLength} characters and risks ellipsis truncation.`,
      snippet: `<meta name="description" content="${metaDesc.slice(0, 155).trimEnd()}." />`,
    });
  }

  // 3. Heading Hierarchy H1 & H2 (20 pts)
  const h1Elements = Array.from(doc.querySelectorAll('h1'))
    .map((el) => (el.textContent || '').trim())
    .filter(Boolean);
  const h2Elements = Array.from(doc.querySelectorAll('h2'))
    .map((el) => (el.textContent || '').trim())
    .filter(Boolean);

  if (h1Elements.length === 1) {
    checks.push({
      id: 'h1-heading',
      category: 'Structure',
      label: 'Primary H1 Heading',
      status: 'pass',
      score: 12,
      maxScore: 12,
      currentValue: `1 H1: "${h1Elements[0]}"`,
      detail: 'Document has a single, clear <h1> headline.',
      recommendation: 'No action needed.',
    });
  } else if (h1Elements.length === 0) {
    checks.push({
      id: 'h1-heading',
      category: 'Structure',
      label: 'Primary H1 Heading',
      status: 'critical',
      score: 0,
      maxScore: 12,
      currentValue: '0 H1 tags found',
      detail: 'Missing <h1> heading weakens topical hierarchy and accessibility.',
      recommendation: 'Add exactly one descriptive <h1> tag near the top of the main content.',
      fixSnippet: '<h1>Clear Page Headline Matching User Intent</h1>',
    });
    fixes.push({
      id: 'fix-h1-missing',
      priority: 'high',
      title: 'Add a single <h1> heading',
      issue: 'No <h1> element was detected on the page.',
      snippet: '<h1>Clear Page Headline Matching User Intent</h1>',
    });
  } else {
    checks.push({
      id: 'h1-heading',
      category: 'Structure',
      label: 'Primary H1 Heading',
      status: 'warning',
      score: 6,
      maxScore: 12,
      currentValue: `${h1Elements.length} H1 tags found`,
      detail: `Multiple <h1> headings (${h1Elements.length}) dilute primary topic focus.`,
      recommendation: 'Keep one primary <h1> and demote secondary section titles to <h2>.',
      fixSnippet: `<h1>${h1Elements[0]}</h1>\n<h2>${h1Elements[1]}</h2>`,
    });
    fixes.push({
      id: 'fix-h1-multiple',
      priority: 'medium',
      title: 'Consolidate to a single <h1>',
      issue: `Found ${h1Elements.length} <h1> elements; convert secondary ones to <h2>.`,
      snippet: `<h2>${h1Elements[1]}</h2>`,
    });
  }

  const hasH3WithoutH2 = doc.querySelectorAll('h3').length > 0 && h2Elements.length === 0;
  if (h2Elements.length >= 1 && !hasH3WithoutH2) {
    checks.push({
      id: 'h2-hierarchy',
      category: 'Structure',
      label: 'H2 Section Hierarchy',
      status: 'pass',
      score: 8,
      maxScore: 8,
      currentValue: `${h2Elements.length} H2 subheading${h2Elements.length === 1 ? '' : 's'}`,
      detail: 'Logical H1 → H2 section breakdown is present without skipped heading levels.',
      recommendation: 'No action needed.',
    });
  } else if (hasH3WithoutH2) {
    checks.push({
      id: 'h2-hierarchy',
      category: 'Structure',
      label: 'H2 Section Hierarchy',
      status: 'warning',
      score: 3,
      maxScore: 8,
      currentValue: '0 H2s (H3 used directly)',
      detail: '<h3> elements appear without any parent <h2> headings, skipping a semantic level.',
      recommendation: 'Introduce <h2> section headings before nesting <h3> sub-items.',
      fixSnippet: '<h2>Section Overview</h2>\n<h3>Subtopic Detail</h3>',
    });
    fixes.push({
      id: 'fix-h2-skip',
      priority: 'medium',
      title: 'Fix skipped heading level (H1 → H3)',
      issue: 'Document uses <h3> without any preceding <h2> headings.',
      snippet: '<h2>Section Overview</h2>',
    });
  } else {
    checks.push({
      id: 'h2-hierarchy',
      category: 'Structure',
      label: 'H2 Section Hierarchy',
      status: 'warning',
      score: 4,
      maxScore: 8,
      currentValue: '0 H2 subheadings',
      detail: 'No <h2> subheadings found to structure scannable sections.',
      recommendation: 'Break up body sections with keyword-relevant <h2> headings.',
      fixSnippet: '<h2>Key Features &amp; Technical Details</h2>',
    });
  }

  // 4. Image Alt Attributes (15 pts)
  const imgs = Array.from(doc.querySelectorAll('img')).filter((el) => {
    const role = el.getAttribute('role');
    const ariaHidden = el.getAttribute('aria-hidden');
    return role !== 'presentation' && ariaHidden !== 'true';
  });

  const missingAltSrcs: string[] = [];
  for (const el of imgs) {
    const alt = el.getAttribute('alt');
    if (alt === null || alt.trim() === '') {
      missingAltSrcs.push(el.getAttribute('src') || '[inline/no-src img]');
    }
  }

  if (imgs.length === 0) {
    checks.push({
      id: 'image-alt',
      category: 'Accessibility',
      label: 'Image Alt Attributes',
      status: 'pass',
      score: 15,
      maxScore: 15,
      currentValue: '0 content images',
      detail: 'No non-decorative <img> elements missing alt attributes.',
      recommendation: 'If you add images, always supply concise, descriptive alt text.',
    });
  } else if (missingAltSrcs.length === 0) {
    checks.push({
      id: 'image-alt',
      category: 'Accessibility',
      label: 'Image Alt Attributes',
      status: 'pass',
      score: 15,
      maxScore: 15,
      currentValue: `${imgs.length}/${imgs.length} images have alt`,
      detail: 'Every non-decorative image includes descriptive alt text.',
      recommendation: 'No action needed.',
    });
  } else {
    const ratio = (imgs.length - missingAltSrcs.length) / imgs.length;
    const altScore = Math.round(ratio * 15);
    checks.push({
      id: 'image-alt',
      category: 'Accessibility',
      label: 'Image Alt Attributes',
      status: missingAltSrcs.length === imgs.length ? 'critical' : 'warning',
      score: altScore,
      maxScore: 15,
      currentValue: `${missingAltSrcs.length} of ${imgs.length} missing alt`,
      detail: `Missing alt attributes on: ${missingAltSrcs.slice(0, 3).join(', ')}${
        missingAltSrcs.length > 3 ? ` (+${missingAltSrcs.length - 3} more)` : ''
      }.`,
      recommendation: 'Add descriptive alt attributes to all informative images for Image Search and WCAG compliance.',
      fixSnippet: `<img src="${missingAltSrcs[0]}" alt="Descriptive summary of image subject" />`,
    });
    fixes.push({
      id: 'fix-image-alt',
      priority: 'high',
      title: `Add alt text to ${missingAltSrcs.length} image(s)`,
      issue: 'Images without alt attributes cannot be indexed for image search or read by screen readers.',
      snippet: `<img src="${missingAltSrcs[0]}" alt="Descriptive summary of what is shown" />`,
    });
  }

  // 5. Canonical URL (15 pts)
  const canonicalHref = (doc.querySelector('link[rel="canonical"]')?.getAttribute('href') || '').trim();
  if (!canonicalHref) {
    checks.push({
      id: 'canonical-url',
      category: 'Crawlability',
      label: 'Canonical Link Tag',
      status: 'critical',
      score: 0,
      maxScore: 15,
      currentValue: 'Missing canonical link',
      detail: 'No <link rel="canonical"> found. Duplicate query parameters may split ranking equity.',
      recommendation: 'Add a self-referencing canonical link with a full HTTPS URL.',
      fixSnippet: '<link rel="canonical" href="https://example.com/your-page-slug" />',
    });
    fixes.push({
      id: 'fix-canonical',
      priority: 'high',
      title: 'Add self-referencing canonical URL',
      issue: 'Missing <link rel="canonical"> leaves duplicate URL variants unresolved.',
      snippet: '<link rel="canonical" href="https://example.com/your-page-slug" />',
    });
  } else if (isValidHttpUrl(canonicalHref)) {
    checks.push({
      id: 'canonical-url',
      category: 'Crawlability',
      label: 'Canonical Link Tag',
      status: 'pass',
      score: 15,
      maxScore: 15,
      currentValue: canonicalHref,
      detail: 'Valid absolute canonical URL is configured.',
      recommendation: 'No action needed.',
    });
  } else {
    checks.push({
      id: 'canonical-url',
      category: 'Crawlability',
      label: 'Canonical Link Tag',
      status: 'warning',
      score: 7,
      maxScore: 15,
      currentValue: canonicalHref,
      detail: 'Canonical URL appears relative or malformed. Search engines prefer absolute HTTPS URLs.',
      recommendation: 'Update canonical href to a full absolute URL starting with https://.',
      fixSnippet: `<link rel="canonical" href="https://example.com${canonicalHref.startsWith('/') ? '' : '/'}${canonicalHref}" />`,
    });
    fixes.push({
      id: 'fix-canonical-absolute',
      priority: 'medium',
      title: 'Use absolute URL in canonical tag',
      issue: `Relative canonical "${canonicalHref}" can fail across protocol/subdomain variants.`,
      snippet: `<link rel="canonical" href="https://example.com${canonicalHref.startsWith('/') ? '' : '/'}${canonicalHref}" />`,
    });
  }

  // 6. Document Language & Mobile Viewport (5 pts)
  const htmlLang = (doc.documentElement?.getAttribute('lang') || '').trim();
  const hasViewport = doc.querySelector('meta[name="viewport"]') !== null;

  if (htmlLang && hasViewport) {
    checks.push({
      id: 'mobile-lang',
      category: 'Technical',
      label: 'Language & Mobile Viewport',
      status: 'pass',
      score: 5,
      maxScore: 5,
      currentValue: `lang="${htmlLang}" · viewport present`,
      detail: 'Both <html lang> and responsive viewport meta tag are declared.',
      recommendation: 'No action needed.',
    });
  } else {
    const partial = (htmlLang ? 2 : 0) + (hasViewport ? 3 : 0);
    const missingItems = [!htmlLang ? 'html[lang]' : null, !hasViewport ? 'meta[name="viewport"]' : null]
      .filter(Boolean)
      .join(' and ');
    checks.push({
      id: 'mobile-lang',
      category: 'Technical',
      label: 'Language & Mobile Viewport',
      status: 'warning',
      score: partial,
      maxScore: 5,
      currentValue: `Missing ${missingItems}`,
      detail: `Missing ${missingItems} affects mobile-first indexing and regional targeting.`,
      recommendation: 'Include lang="en" on <html> and a responsive viewport meta tag.',
      fixSnippet: '<html lang="en">\n<meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    });
  }

  // 7. Social & Structured Data Signals (5 pts)
  const ogTitle = (doc.querySelector('meta[property="og:title"]')?.getAttribute('content') || '').trim();
  const ogDescription = (doc.querySelector('meta[property="og:description"]')?.getAttribute('content') || '').trim();
  const jsonLdScripts = Array.from(doc.querySelectorAll('script[type="application/ld+json"]'));
  const jsonLdTypes: string[] = [];
  let validJsonLdCount = 0;

  for (const script of jsonLdScripts) {
    const raw = (script.textContent || '').trim();
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown> | Array<Record<string, unknown>>;
      validJsonLdCount += 1;
      const items = Array.isArray(parsed) ? parsed : [parsed];
      for (const item of items) {
        if (item && typeof item['@type'] === 'string') {
          jsonLdTypes.push(item['@type']);
        }
      }
    } catch {
      // Ignore malformed JSON-LD
    }
  }

  const hasOg = Boolean(ogTitle && ogDescription);
  const hasValidSchema = validJsonLdCount > 0;

  if (hasOg && hasValidSchema) {
    checks.push({
      id: 'social-schema',
      category: 'Rich Results',
      label: 'Open Graph & JSON-LD Schema',
      status: 'pass',
      score: 5,
      maxScore: 5,
      currentValue: `OG tags · ${validJsonLdCount} JSON-LD (${jsonLdTypes.join(', ') || 'Valid'})`,
      detail: 'Open Graph metadata and valid Schema.org JSON-LD structured data detected.',
      recommendation: 'No action needed.',
    });
  } else {
    const socialScore = (hasOg ? 2 : 0) + (hasValidSchema ? 3 : 0);
    const missingSignals = [
      !hasOg ? 'Open Graph (og:title, og:description)' : null,
      !hasValidSchema ? 'JSON-LD Schema' : null,
    ]
      .filter(Boolean)
      .join(' & ');
    checks.push({
      id: 'social-schema',
      category: 'Rich Results',
      label: 'Open Graph & JSON-LD Schema',
      status: 'warning',
      score: socialScore,
      maxScore: 5,
      currentValue: `Missing ${missingSignals}`,
      detail: `Adding ${missingSignals} unlocks Rich Results and clean social share previews.`,
      recommendation: 'Switch to the Schema Generator tab to build and embed valid JSON-LD.',
      fixSnippet:
        '<meta property="og:title" content="Page Title" />\n<meta property="og:description" content="Concise social summary." />',
    });
    if (!hasValidSchema) {
      fixes.push({
        id: 'fix-jsonld',
        priority: 'medium',
        title: 'Embed Schema.org JSON-LD structured data',
        issue: 'No valid <script type="application/ld+json"> block found.',
        snippet: 'Use the Schema Generator tab to generate Article, Product, LocalBusiness, or FAQPage JSON-LD.',
      });
    }
  }

  const bodyText = (doc.body?.textContent || '').replace(/\s+/g, ' ').trim();
  const wordCount = bodyText ? bodyText.split(' ').length : 0;

  const totalScore = Math.max(
    0,
    Math.min(
      100,
      checks.reduce((acc, c) => acc + c.score, 0),
    ),
  );

  return {
    score: totalScore,
    grade: computeGrade(totalScore),
    auditedAt: new Date().toISOString(),
    source,
    summary: {
      passed: checks.filter((c) => c.status === 'pass').length,
      warnings: checks.filter((c) => c.status === 'warning').length,
      critical: checks.filter((c) => c.status === 'critical').length,
      totalChecks: checks.length,
      wordCount,
    },
    extracted: {
      title: titleText || null,
      titleLength,
      metaDescription: metaDesc || null,
      metaDescriptionLength: metaDescLength,
      h1Count: h1Elements.length,
      h1Texts: h1Elements,
      h2Count: h2Elements.length,
      h2Texts: h2Elements,
      canonicalUrl: canonicalHref || null,
      totalImages: imgs.length,
      imagesMissingAlt: missingAltSrcs,
      htmlLang: htmlLang || null,
      hasViewport,
      ogTitle: ogTitle || null,
      ogDescription: ogDescription || null,
      jsonLdCount: validJsonLdCount,
      jsonLdTypes,
    },
    checks,
    fixes,
  };
}

export function formatMarkdownReport(report: SeoAuditReport): string {
  const lines: string[] = [];
  lines.push('# Technical SEO Audit Report');
  lines.push('');
  lines.push(`- **Source:** \`${report.source}\``);
  lines.push(`- **Overall Score:** **${report.score}/100** (Grade ${report.grade})`);
  lines.push(`- **Audited At:** ${report.auditedAt}`);
  lines.push(
    `- **Summary:** ${report.summary.passed} Passed · ${report.summary.warnings} Warnings · ${report.summary.critical} Critical · ${report.summary.wordCount} Words`,
  );
  lines.push('');
  lines.push('## Check Breakdown');
  lines.push('');
  lines.push('| Check | Status | Score | Observed | Recommendation |');
  lines.push('| --- | --- | --- | --- | --- |');

  for (const check of report.checks) {
    const statusLabel = check.status.toUpperCase();
    const observed = check.currentValue.replace(/\|/g, '\\|');
    const rec = check.recommendation.replace(/\|/g, '\\|');
    lines.push(`| ${check.label} | ${statusLabel} | ${check.score}/${check.maxScore} | ${observed} | ${rec} |`);
  }

  if (report.fixes.length > 0) {
    lines.push('');
    lines.push('## Prioritized Fix Snippets');
    lines.push('');
    for (const fix of report.fixes) {
      lines.push(`### [${fix.priority.toUpperCase()}] ${fix.title}`);
      lines.push(fix.issue);
      lines.push('');
      lines.push('```html');
      lines.push(fix.snippet);
      lines.push('```');
      lines.push('');
    }
  }

  return lines.join('\n');
}
