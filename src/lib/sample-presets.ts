export interface HtmlPreset {
  id: string;
  label: string;
  description: string;
  html: string;
}

export const HTML_PRESETS: HtmlPreset[] = [
  {
    id: 'agency-landing',
    label: 'Agency Landing (Needs Fixes)',
    description: 'Missing canonical, brief meta description, 1 missing image alt, no JSON-LD.',
    html: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>CloudSync Backup Software for Small Business Teams and Agencies</title>
    <meta name="description" content="Automated encrypted backups for agencies." />
  </head>
  <body>
    <main>
      <h1>Automated Cloud Backups Built for Modern Agencies</h1>
      <img src="/assets/dashboard-preview.png" alt="CloudSync backup schedule dashboard" />
      <img src="/assets/encryption-diagram.png" />

      <h2>Zero-Downtime Incremental Snapshots</h2>
      <p>
        Keep client repositories, databases, and design assets backed up hourly with
        immutable object storage and instant point-in-time recovery.
      </p>

      <h2>Predictable Per-Workspace Pricing</h2>
      <p>
        Start with 500 GB included and scale storage automatically without surprise egress fees.
      </p>
    </main>
  </body>
</html>`,
  },
  {
    id: 'ecommerce-product',
    label: 'Optimized Product Page',
    description: 'Clean metadata, canonical URL, alt attributes, Open Graph, and Product JSON-LD.',
    html: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>ErgoDesk Pro Standing Frame | Workspace Foundry</title>
    <meta name="description" content="Dual-motor steel standing desk frame with programmable height presets, 300 lb lift capacity, and a 10-year structural warranty." />
    <link rel="canonical" href="https://workspacefoundry.example.com/products/ergodesk-pro" />
    <meta property="og:title" content="ErgoDesk Pro Standing Frame | Workspace Foundry" />
    <meta property="og:description" content="Dual-motor steel standing desk frame with programmable height presets and quiet lift." />
    <script type="application/ld+json">
      {
        "@context": "https://schema.org",
        "@type": "Product",
        "name": "ErgoDesk Pro Standing Frame",
        "sku": "EDP-2026-BLK",
        "offers": {
          "@type": "Offer",
          "price": "549.00",
          "priceCurrency": "USD",
          "availability": "https://schema.org/InStock"
        }
      }
    </script>
  </head>
  <body>
    <main>
      <h1>ErgoDesk Pro Dual-Motor Standing Desk Frame</h1>
      <img src="/images/ergodesk-pro-front.jpg" alt="Matte black ErgoDesk Pro frame in studio lighting" />
      <h2>Engineered for Stability at Full Extension</h2>
      <p>Precision cold-rolled steel columns minimize lateral wobble even at 48 inches.</p>
      <h2>Technical Specifications</h2>
      <p>Height range 24.5 to 50.2 inches with whisper-quiet 38 dB dual motors.</p>
    </main>
  </body>
</html>`,
  },
  {
    id: 'broken-draft',
    label: 'Critical Issues Draft',
    description: 'Missing title, missing description, duplicate H1s, skipped H3, unannotated images.',
    html: `<html>
  <head>
    <meta charset="UTF-8" />
  </head>
  <body>
    <h1>Welcome to Our Platform</h1>
    <h1>Pricing Overview</h1>
    <img src="/hero.jpg" />
    <img src="/chart.png" alt="" />
    <h3>Quick Feature Highlights</h3>
    <p>Fast deployment with zero setup friction.</p>
  </body>
</html>`,
  },
];
