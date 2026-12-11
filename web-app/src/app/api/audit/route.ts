import * as cheerio from 'cheerio';
import { NextRequest, NextResponse } from 'next/server';
import { computeGrade, type AuditCheck, type AuditFix, type SeoAuditReport } from '@/lib/seo-audit';

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isBlockedPrivateHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (lower === 'localhost' || lower === '127.0.0.1' || lower === '::1' || lower.endsWith('.local')) {
    return true;
  }
  if (/^(10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(lower)) {
    return true;
  }
  return false;
}

function auditHtmlWithCheerio(html: string, source: string): SeoAuditReport {
  const $ = cheerio.load(html);
  const checks: AuditCheck[] = [];
  const fixes: AuditFix[] = [];

  const titleText = $('head title').first().text().trim() || $('title').first().text().trim();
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
      detail: `Title is too short (${titleLength} chars). Aim for 30–60 characters.`,
      recommendation: 'Expand the title with a secondary modifier or brand name.',
      fixSnippet: `<title>${titleText} — Complete Guide &amp; Specifications</title>`,
    });
  } else {
    checks.push({
      id: 'title-tag',
      category: 'Metadata',
      label: 'Document Title Tag',
      status: 'warning',
      score: 14,
      maxScore: 20,
      currentValue: `${titleLength} chars (long)`,
      detail: `Title exceeds 60 characters (${titleLength} chars) and may truncate in Google SERPs.`,
      recommendation: 'Trim the title to 60 characters or fewer.',
      fixSnippet: `<title>${titleText.slice(0, 57).trimEnd()}</title>`,
    });
  }

  const metaDesc = ($('meta[name="description"]').attr('content') ?? '').trim();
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
      recommendation: 'Add a compelling 120–160 character summary.',
      fixSnippet:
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
  } else {
    checks.push({
      id: 'meta-description',
      category: 'Metadata',
      label: 'Meta Description',
      status: 'warning',
      score: metaDescLength < 120 ? 12 : 14,
      maxScore: 20,
      currentValue: `${metaDescLength} chars`,
      detail: `Meta description is ${metaDescLength} characters (ideal: 120–160).`,
      recommendation: 'Refine copy to fit the 120–160 character SERP window.',
    });
  }

  const h1Elements = $('h1')
    .map((_, el) => $(el).text().trim())
    .get()
    .filter(Boolean);
  const h2Elements = $('h2')
    .map((_, el) => $(el).text().trim())
    .get()
    .filter(Boolean);

  checks.push(
    h1Elements.length === 1
      ? {
          id: 'h1-heading',
          category: 'Structure',
          label: 'Primary H1 Heading',
          status: 'pass',
          score: 12,
          maxScore: 12,
          currentValue: `1 H1: "${h1Elements[0]}"`,
          detail: 'Document has a single, clear <h1> headline.',
          recommendation: 'No action needed.',
        }
      : {
          id: 'h1-heading',
          category: 'Structure',
          label: 'Primary H1 Heading',
          status: h1Elements.length === 0 ? 'critical' : 'warning',
          score: h1Elements.length === 0 ? 0 : 6,
          maxScore: 12,
          currentValue: `${h1Elements.length} H1 tags found`,
          detail: 'Use exactly one <h1> tag per page.',
          recommendation: 'Ensure a single descriptive <h1> headline.',
          fixSnippet: '<h1>Clear Page Headline Matching User Intent</h1>',
        },
  );

  const hasH3WithoutH2 = $('h3').length > 0 && h2Elements.length === 0;
  checks.push(
    h2Elements.length >= 1 && !hasH3WithoutH2
      ? {
          id: 'h2-hierarchy',
          category: 'Structure',
          label: 'H2 Section Hierarchy',
          status: 'pass',
          score: 8,
          maxScore: 8,
          currentValue: `${h2Elements.length} H2 subheadings`,
          detail: 'Logical H1 → H2 section breakdown is present.',
          recommendation: 'No action needed.',
        }
      : {
          id: 'h2-hierarchy',
          category: 'Structure',
          label: 'H2 Section Hierarchy',
          status: 'warning',
          score: hasH3WithoutH2 ? 3 : 4,
          maxScore: 8,
          currentValue: `${h2Elements.length} H2s`,
          detail: hasH3WithoutH2 ? '<h3> used without parent <h2>.' : 'No <h2> subheadings found.',
          recommendation: 'Structure content sections with <h2> headings.',
        },
  );

  const imgs = $('img')
    .toArray()
    .filter((el) => $(el).attr('role') !== 'presentation' && $(el).attr('aria-hidden') !== 'true');
  const missingAltSrcs = imgs
    .filter((el) => {
      const alt = $(el).attr('alt');
      return alt === undefined || alt.trim() === '';
    })
    .map((el) => $(el).attr('src') || '[inline/no-src img]');

  checks.push(
    missingAltSrcs.length === 0
      ? {
          id: 'image-alt',
          category: 'Accessibility',
          label: 'Image Alt Attributes',
          status: 'pass',
          score: 15,
          maxScore: 15,
          currentValue: imgs.length === 0 ? '0 content images' : `${imgs.length}/${imgs.length} images have alt`,
          detail: 'All informative images include descriptive alt text.',
          recommendation: 'No action needed.',
        }
      : {
          id: 'image-alt',
          category: 'Accessibility',
          label: 'Image Alt Attributes',
          status: missingAltSrcs.length === imgs.length ? 'critical' : 'warning',
          score: Math.round(((imgs.length - missingAltSrcs.length) / imgs.length) * 15),
          maxScore: 15,
          currentValue: `${missingAltSrcs.length} of ${imgs.length} missing alt`,
          detail: `Missing alt on: ${missingAltSrcs.slice(0, 3).join(', ')}`,
          recommendation: 'Add descriptive alt attributes to all informative images.',
          fixSnippet: `<img src="${missingAltSrcs[0]}" alt="Descriptive summary of image subject" />`,
        },
  );

  const canonicalHref = ($('link[rel="canonical"]').attr('href') ?? '').trim();
  checks.push(
    canonicalHref && isValidHttpUrl(canonicalHref)
      ? {
          id: 'canonical-url',
          category: 'Crawlability',
          label: 'Canonical Link Tag',
          status: 'pass',
          score: 15,
          maxScore: 15,
          currentValue: canonicalHref,
          detail: 'Valid absolute canonical URL is configured.',
          recommendation: 'No action needed.',
        }
      : {
          id: 'canonical-url',
          category: 'Crawlability',
          label: 'Canonical Link Tag',
          status: canonicalHref ? 'warning' : 'critical',
          score: canonicalHref ? 7 : 0,
          maxScore: 15,
          currentValue: canonicalHref || 'Missing canonical link',
          detail: canonicalHref ? 'Canonical URL is relative or malformed.' : 'No <link rel="canonical"> found.',
          recommendation: 'Add an absolute HTTPS canonical URL.',
          fixSnippet: '<link rel="canonical" href="https://example.com/your-page-slug" />',
        },
  );

  const htmlLang = ($('html').attr('lang') ?? '').trim();
  const hasViewport = $('meta[name="viewport"]').length > 0;
  checks.push({
    id: 'mobile-lang',
    category: 'Technical',
    label: 'Language & Mobile Viewport',
    status: htmlLang && hasViewport ? 'pass' : 'warning',
    score: (htmlLang ? 2 : 0) + (hasViewport ? 3 : 0),
    maxScore: 5,
    currentValue: htmlLang && hasViewport ? `lang="${htmlLang}" · viewport present` : 'Missing lang or viewport',
    detail: htmlLang && hasViewport ? 'Language and viewport attributes declared.' : 'Declare <html lang> and viewport meta.',
    recommendation: htmlLang && hasViewport ? 'No action needed.' : 'Add lang="en" and responsive viewport meta.',
  });

  const ogTitle = ($('meta[property="og:title"]').attr('content') ?? '').trim();
  const ogDescription = ($('meta[property="og:description"]').attr('content') ?? '').trim();
  const jsonLdScripts = $('script[type="application/ld+json"]').toArray();
  const jsonLdTypes: string[] = [];
  let validJsonLdCount = 0;

  for (const script of jsonLdScripts) {
    const raw = $(script).html()?.trim() ?? '';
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
      // ignore invalid JSON-LD
    }
  }

  const hasOg = Boolean(ogTitle && ogDescription);
  const hasSchema = validJsonLdCount > 0;
  checks.push({
    id: 'social-schema',
    category: 'Rich Results',
    label: 'Open Graph & JSON-LD Schema',
    status: hasOg && hasSchema ? 'pass' : 'warning',
    score: (hasOg ? 2 : 0) + (hasSchema ? 3 : 0),
    maxScore: 5,
    currentValue: hasOg && hasSchema ? `OG tags · ${validJsonLdCount} JSON-LD` : 'Incomplete OG or JSON-LD',
    detail: hasOg && hasSchema ? 'Open Graph and JSON-LD detected.' : 'Add Open Graph tags and JSON-LD schema.',
    recommendation: hasOg && hasSchema ? 'No action needed.' : 'Generate JSON-LD in the Schema Generator tab.',
  });

  const bodyText = $('body').text().replace(/\s+/g, ' ').trim();
  const wordCount = bodyText ? bodyText.split(' ').length : 0;
  const totalScore = Math.max(0, Math.min(100, checks.reduce((sum, item) => sum + item.score, 0)));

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

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { html?: string; url?: string };

    if (body.url) {
      if (!isValidHttpUrl(body.url)) {
        return NextResponse.json({ error: 'Please provide a valid http:// or https:// URL.' }, { status: 400 });
      }
      const parsedUrl = new URL(body.url);
      if (isBlockedPrivateHost(parsedUrl.hostname)) {
        return NextResponse.json({ error: 'Private or local network hosts cannot be audited.' }, { status: 400 });
      }

      const response = await fetch(parsedUrl.toString(), {
        headers: { 'User-Agent': 'SearchLens-SEO-Auditor/1.0' },
        signal: AbortSignal.timeout(8000),
      });

      if (!response.ok) {
        return NextResponse.json(
          { error: `Target URL returned HTTP ${response.status}. Paste raw HTML instead if blocked.` },
          { status: 422 },
        );
      }

      const html = await response.text();
      return NextResponse.json(auditHtmlWithCheerio(html, parsedUrl.toString()));
    }

    if (typeof body.html === 'string' && body.html.trim().length > 0) {
      return NextResponse.json(auditHtmlWithCheerio(body.html, 'api-html'));
    }

    return NextResponse.json({ error: 'Provide either an html string or a public url.' }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to complete SEO audit.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
