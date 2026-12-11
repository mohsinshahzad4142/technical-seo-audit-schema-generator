'use client';

import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  buildArticleSchema,
  buildFaqPageSchema,
  buildLocalBusinessSchema,
  buildProductSchema,
  validateSchemaInput,
  type ArticleInput,
  type FaqPageInput,
  type LocalBusinessInput,
  type ProductInput,
  type SupportedSchemaType,
} from '@/lib/schema-generator';

const INITIAL_ARTICLE: ArticleInput = {
  articleType: 'Article',
  headline: 'Technical SEO Audit Guide for High-Speed Web Apps',
  description:
    'Step-by-step engineering breakdown covering canonical URLs, heading hierarchy, image alt tags, and Schema.org JSON-LD.',
  url: 'https://example.com/blog/technical-seo-audit-guide',
  image: 'https://example.com/images/seo-audit-cover.jpg',
  authorName: 'Jordan Rivera',
  authorUrl: 'https://example.com/authors/jordan-rivera',
  publisherName: 'SearchLens Studio',
  publisherLogo: 'https://example.com/logo.png',
  datePublished: '2026-03-18',
  dateModified: '2026-03-22',
};

const INITIAL_PRODUCT: ProductInput = {
  name: 'ErgoDesk Pro Standing Frame',
  description:
    'Dual-motor steel standing desk frame with programmable height presets and whisper-quiet lift.',
  image: 'https://example.com/products/ergodesk-pro.jpg',
  sku: 'EDP-2026-BLK',
  brandName: 'Workspace Foundry',
  url: 'https://example.com/products/ergodesk-pro',
  price: '549.00',
  priceCurrency: 'USD',
  availability: 'InStock',
  ratingValue: '4.8',
  reviewCount: '142',
};

const INITIAL_LOCAL_BUSINESS: LocalBusinessInput = {
  businessType: 'LocalBusiness',
  name: 'Northbound Specialty Roasters',
  description:
    'Small-batch coffee roastery and espresso bar in Seattle serving single-origin pour-overs and fresh pastries.',
  url: 'https://northboundroasters.example.com',
  telephone: '+1-206-555-0194',
  priceRange: '$$',
  image: 'https://northboundroasters.example.com/storefront.jpg',
  streetAddress: '418 Pine Street',
  addressLocality: 'Seattle',
  addressRegion: 'WA',
  postalCode: '98101',
  addressCountry: 'US',
  latitude: '47.6114',
  longitude: '-122.3372',
  opens: '07:00',
  closes: '18:00',
};

const INITIAL_FAQ: FaqPageInput = {
  url: 'https://example.com/faq',
  items: [
    {
      question: 'How does JSON-LD structured data help search rankings?',
      answer:
        'JSON-LD helps search crawlers understand page entities unambiguously, qualifying eligible pages for Rich Results like FAQ accordions, product pricing, and review stars.',
    },
    {
      question: 'Where should I place the generated script tag?',
      answer:
        'Paste the <script type="application/ld+json"> block inside your HTML <head> or right before the closing </body> tag.',
    },
  ],
};

const SCHEMA_TYPES: Array<{ id: SupportedSchemaType; label: string; hint: string }> = [
  { id: 'Article', label: 'Article', hint: 'Blog posts, news & guides' },
  { id: 'Product', label: 'Product', hint: 'E-commerce offers & ratings' },
  { id: 'LocalBusiness', label: 'LocalBusiness', hint: 'Storefronts, address & geo' },
  { id: 'FAQPage', label: 'FAQPage', hint: 'Accordion rich results' },
];

export function SchemaGeneratorWorkspace() {
  const [schemaType, setSchemaType] = useState<SupportedSchemaType>('Article');
  const [wrapScriptTag, setWrapScriptTag] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const [article, setArticle] = useState<ArticleInput>(INITIAL_ARTICLE);
  const [product, setProduct] = useState<ProductInput>(INITIAL_PRODUCT);
  const [localBusiness, setLocalBusiness] = useState<LocalBusinessInput>(INITIAL_LOCAL_BUSINESS);
  const [faq, setFaq] = useState<FaqPageInput>(INITIAL_FAQ);

  const { jsonString, formattedOutput, validation } = useMemo(() => {
    let schemaObj: Record<string, unknown>;
    let currentData: ArticleInput | ProductInput | LocalBusinessInput | FaqPageInput;

    if (schemaType === 'Article') {
      schemaObj = buildArticleSchema(article);
      currentData = article;
    } else if (schemaType === 'Product') {
      schemaObj = buildProductSchema(product);
      currentData = product;
    } else if (schemaType === 'LocalBusiness') {
      schemaObj = buildLocalBusinessSchema(localBusiness);
      currentData = localBusiness;
    } else {
      schemaObj = buildFaqPageSchema(faq);
      currentData = faq;
    }

    const rawJson = JSON.stringify(schemaObj, null, 2);
    const wrapped = wrapScriptTag
      ? `<script type="application/ld+json">\n${rawJson}\n</script>`
      : rawJson;

    return {
      jsonString: rawJson,
      formattedOutput: wrapped,
      validation: validateSchemaInput(schemaType, currentData),
    };
  }, [schemaType, wrapScriptTag, article, product, localBusiness, faq]);

  function handleCopy() {
    navigator.clipboard.writeText(formattedOutput);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  function handleDownloadJson() {
    const blob = new Blob([jsonString + '\n'], { type: 'application/ld+json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${schemaType.toLowerCase()}.schema.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Column: Schema Type & Form */}
      <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6">
        <div className="pb-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-900">Schema.org Entity Builder</h2>
          <p className="mt-1 text-xs text-slate-500">
            Select an entity type and customize properties for Google Rich Results.
          </p>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2" role="tablist" aria-label="Schema types">
            {SCHEMA_TYPES.map((item) => {
              const active = schemaType === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSchemaType(item.id)}
                  className={`px-3 py-2.5 text-left rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span className="block text-xs font-semibold whitespace-nowrap">{item.label}</span>
                  <span
                    className={`block mt-0.5 text-[11px] truncate ${
                      active ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {item.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Fields by Schema Type */}
        <div className="mt-5 space-y-4">
          {schemaType === 'Article' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="art-subtype" className="block text-xs font-medium text-slate-700 mb-1">
                    Article Subtype
                  </label>
                  <select
                    id="art-subtype"
                    value={article.articleType}
                    onChange={(e) =>
                      setArticle({
                        ...article,
                        articleType: e.target.value as ArticleInput['articleType'],
                      })
                    }
                    className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  >
                    <option value="Article">Article</option>
                    <option value="BlogPosting">BlogPosting</option>
                    <option value="NewsArticle">NewsArticle</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="art-url" className="block text-xs font-medium text-slate-700 mb-1">
                    Canonical Page URL
                  </label>
                  <input
                    id="art-url"
                    type="url"
                    value={article.url}
                    onChange={(e) => setArticle({ ...article, url: e.target.value })}
                    className="w-full h-10 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="art-headline" className="block text-xs font-medium text-slate-700 mb-1">
                  Headline (Required)
                </label>
                <input
                  id="art-headline"
                  type="text"
                  value={article.headline}
                  onChange={(e) => setArticle({ ...article, headline: e.target.value })}
                  className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                />
              </div>

              <div>
                <label htmlFor="art-desc" className="block text-xs font-medium text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  id="art-desc"
                  rows={2}
                  value={article.description}
                  onChange={(e) => setArticle({ ...article, description: e.target.value })}
                  className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="art-author" className="block text-xs font-medium text-slate-700 mb-1">
                    Author Name (Required)
                  </label>
                  <input
                    id="art-author"
                    type="text"
                    value={article.authorName}
                    onChange={(e) => setArticle({ ...article, authorName: e.target.value })}
                    className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="art-publisher" className="block text-xs font-medium text-slate-700 mb-1">
                    Publisher Name
                  </label>
                  <input
                    id="art-publisher"
                    type="text"
                    value={article.publisherName}
                    onChange={(e) => setArticle({ ...article, publisherName: e.target.value })}
                    className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="art-pub-date" className="block text-xs font-medium text-slate-700 mb-1">
                    Date Published (Required)
                  </label>
                  <input
                    id="art-pub-date"
                    type="date"
                    value={article.datePublished}
                    onChange={(e) => setArticle({ ...article, datePublished: e.target.value })}
                    className="w-full h-10 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="art-mod-date" className="block text-xs font-medium text-slate-700 mb-1">
                    Date Modified
                  </label>
                  <input
                    id="art-mod-date"
                    type="date"
                    value={article.dateModified}
                    onChange={(e) => setArticle({ ...article, dateModified: e.target.value })}
                    className="w-full h-10 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="art-image" className="block text-xs font-medium text-slate-700 mb-1">
                  Featured Image URL
                </label>
                <input
                  id="art-image"
                  type="url"
                  value={article.image}
                  onChange={(e) => setArticle({ ...article, image: e.target.value })}
                  className="w-full h-10 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                />
              </div>
            </>
          )}

          {schemaType === 'Product' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="prod-name" className="block text-xs font-medium text-slate-700 mb-1">
                    Product Name (Required)
                  </label>
                  <input
                    id="prod-name"
                    type="text"
                    value={product.name}
                    onChange={(e) => setProduct({ ...product, name: e.target.value })}
                    className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="prod-brand" className="block text-xs font-medium text-slate-700 mb-1">
                    Brand Name
                  </label>
                  <input
                    id="prod-brand"
                    type="text"
                    value={product.brandName}
                    onChange={(e) => setProduct({ ...product, brandName: e.target.value })}
                    className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="prod-desc" className="block text-xs font-medium text-slate-700 mb-1">
                  Product Description
                </label>
                <textarea
                  id="prod-desc"
                  rows={2}
                  value={product.description}
                  onChange={(e) => setProduct({ ...product, description: e.target.value })}
                  className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="prod-price" className="block text-xs font-medium text-slate-700 mb-1">
                    Price (Required)
                  </label>
                  <input
                    id="prod-price"
                    type="text"
                    value={product.price}
                    onChange={(e) => setProduct({ ...product, price: e.target.value })}
                    className="w-full h-10 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="prod-curr" className="block text-xs font-medium text-slate-700 mb-1">
                    Currency
                  </label>
                  <input
                    id="prod-curr"
                    type="text"
                    value={product.priceCurrency}
                    onChange={(e) => setProduct({ ...product, priceCurrency: e.target.value })}
                    className="w-full h-10 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="prod-avail" className="block text-xs font-medium text-slate-700 mb-1">
                    Availability
                  </label>
                  <select
                    id="prod-avail"
                    value={product.availability}
                    onChange={(e) =>
                      setProduct({
                        ...product,
                        availability: e.target.value as ProductInput['availability'],
                      })
                    }
                    className="w-full h-10 px-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  >
                    <option value="InStock">InStock</option>
                    <option value="OutOfStock">OutOfStock</option>
                    <option value="PreOrder">PreOrder</option>
                    <option value="BackOrder">BackOrder</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="prod-sku" className="block text-xs font-medium text-slate-700 mb-1">
                    SKU
                  </label>
                  <input
                    id="prod-sku"
                    type="text"
                    value={product.sku}
                    onChange={(e) => setProduct({ ...product, sku: e.target.value })}
                    className="w-full h-10 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="prod-rating" className="block text-xs font-medium text-slate-700 mb-1">
                    Rating (1–5)
                  </label>
                  <input
                    id="prod-rating"
                    type="text"
                    value={product.ratingValue}
                    onChange={(e) => setProduct({ ...product, ratingValue: e.target.value })}
                    className="w-full h-10 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="prod-reviews" className="block text-xs font-medium text-slate-700 mb-1">
                    Review Count
                  </label>
                  <input
                    id="prod-reviews"
                    type="text"
                    value={product.reviewCount}
                    onChange={(e) => setProduct({ ...product, reviewCount: e.target.value })}
                    className="w-full h-10 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="prod-url" className="block text-xs font-medium text-slate-700 mb-1">
                    Product URL
                  </label>
                  <input
                    id="prod-url"
                    type="url"
                    value={product.url}
                    onChange={(e) => setProduct({ ...product, url: e.target.value })}
                    className="w-full h-10 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="prod-image" className="block text-xs font-medium text-slate-700 mb-1">
                    Image URL
                  </label>
                  <input
                    id="prod-image"
                    type="url"
                    value={product.image}
                    onChange={(e) => setProduct({ ...product, image: e.target.value })}
                    className="w-full h-10 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
              </div>
            </>
          )}

          {schemaType === 'LocalBusiness' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="biz-name" className="block text-xs font-medium text-slate-700 mb-1">
                    Business Name (Required)
                  </label>
                  <input
                    id="biz-name"
                    type="text"
                    value={localBusiness.name}
                    onChange={(e) => setLocalBusiness({ ...localBusiness, name: e.target.value })}
                    className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="biz-type" className="block text-xs font-medium text-slate-700 mb-1">
                    Schema Subtype
                  </label>
                  <select
                    id="biz-type"
                    value={localBusiness.businessType}
                    onChange={(e) =>
                      setLocalBusiness({ ...localBusiness, businessType: e.target.value })
                    }
                    className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  >
                    <option value="LocalBusiness">LocalBusiness</option>
                    <option value="Restaurant">Restaurant</option>
                    <option value="Store">Store</option>
                    <option value="ProfessionalService">ProfessionalService</option>
                    <option value="MedicalBusiness">MedicalBusiness</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="biz-street" className="block text-xs font-medium text-slate-700 mb-1">
                  Street Address (Required)
                </label>
                <input
                  id="biz-street"
                  type="text"
                  value={localBusiness.streetAddress}
                  onChange={(e) =>
                    setLocalBusiness({ ...localBusiness, streetAddress: e.target.value })
                  }
                  className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label htmlFor="biz-city" className="block text-xs font-medium text-slate-700 mb-1">
                    City
                  </label>
                  <input
                    id="biz-city"
                    type="text"
                    value={localBusiness.addressLocality}
                    onChange={(e) =>
                      setLocalBusiness({ ...localBusiness, addressLocality: e.target.value })
                    }
                    className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="biz-state" className="block text-xs font-medium text-slate-700 mb-1">
                    State / Region
                  </label>
                  <input
                    id="biz-state"
                    type="text"
                    value={localBusiness.addressRegion}
                    onChange={(e) =>
                      setLocalBusiness({ ...localBusiness, addressRegion: e.target.value })
                    }
                    className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="biz-zip" className="block text-xs font-medium text-slate-700 mb-1">
                    Postal Code
                  </label>
                  <input
                    id="biz-zip"
                    type="text"
                    value={localBusiness.postalCode}
                    onChange={(e) =>
                      setLocalBusiness({ ...localBusiness, postalCode: e.target.value })
                    }
                    className="w-full h-10 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="biz-country" className="block text-xs font-medium text-slate-700 mb-1">
                    Country
                  </label>
                  <input
                    id="biz-country"
                    type="text"
                    value={localBusiness.addressCountry}
                    onChange={(e) =>
                      setLocalBusiness({ ...localBusiness, addressCountry: e.target.value })
                    }
                    className="w-full h-10 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="biz-phone" className="block text-xs font-medium text-slate-700 mb-1">
                    Telephone
                  </label>
                  <input
                    id="biz-phone"
                    type="text"
                    value={localBusiness.telephone}
                    onChange={(e) =>
                      setLocalBusiness({ ...localBusiness, telephone: e.target.value })
                    }
                    className="w-full h-10 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="biz-opens" className="block text-xs font-medium text-slate-700 mb-1">
                    Opens (M–F)
                  </label>
                  <input
                    id="biz-opens"
                    type="text"
                    value={localBusiness.opens}
                    onChange={(e) => setLocalBusiness({ ...localBusiness, opens: e.target.value })}
                    className="w-full h-10 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="biz-closes" className="block text-xs font-medium text-slate-700 mb-1">
                    Closes (M–F)
                  </label>
                  <input
                    id="biz-closes"
                    type="text"
                    value={localBusiness.closes}
                    onChange={(e) => setLocalBusiness({ ...localBusiness, closes: e.target.value })}
                    className="w-full h-10 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="biz-url" className="block text-xs font-medium text-slate-700 mb-1">
                    Website URL
                  </label>
                  <input
                    id="biz-url"
                    type="url"
                    value={localBusiness.url}
                    onChange={(e) => setLocalBusiness({ ...localBusiness, url: e.target.value })}
                    className="w-full h-10 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="biz-price" className="block text-xs font-medium text-slate-700 mb-1">
                    Price Range
                  </label>
                  <input
                    id="biz-price"
                    type="text"
                    value={localBusiness.priceRange}
                    onChange={(e) =>
                      setLocalBusiness({ ...localBusiness, priceRange: e.target.value })
                    }
                    className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                  />
                </div>
              </div>
            </>
          )}

          {schemaType === 'FAQPage' && (
            <>
              <div>
                <label htmlFor="faq-url" className="block text-xs font-medium text-slate-700 mb-1">
                  FAQ Page URL
                </label>
                <input
                  id="faq-url"
                  type="url"
                  value={faq.url}
                  onChange={(e) => setFaq({ ...faq, url: e.target.value })}
                  className="w-full h-10 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-700">
                    Questions &amp; Answers ({faq.items.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setFaq({
                        ...faq,
                        items: [...faq.items, { question: '', answer: '' }],
                      })
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-md transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Add Question
                  </button>
                </div>

                {faq.items.map((item, idx) => (
                  <div key={idx} className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        Q{idx + 1}
                      </span>
                      {faq.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setFaq({
                              ...faq,
                              items: faq.items.filter((_, itemIdx) => itemIdx !== idx),
                            })
                          }
                          aria-label={`Remove question ${idx + 1}`}
                          className="p-1 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      placeholder="Question..."
                      value={item.question}
                      onChange={(e) => {
                        const updated = [...faq.items];
                        updated[idx] = { ...updated[idx], question: e.target.value };
                        setFaq({ ...faq, items: updated });
                      }}
                      className="w-full h-9 px-3 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:border-teal-700"
                    />
                    <textarea
                      rows={2}
                      placeholder="Accepted answer..."
                      value={item.answer}
                      onChange={(e) => {
                        const updated = [...faq.items];
                        updated[idx] = { ...updated[idx], answer: e.target.value };
                        setFaq({ ...faq, items: updated });
                      }}
                      className="w-full p-2.5 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:border-teal-700"
                    />
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Right Column: Live JSON-LD Output + Validation */}
      <div className="lg:col-span-6 flex flex-col gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-2.5">
              {validation.valid ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" aria-hidden="true" />
              )}
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  {validation.valid
                    ? `Valid ${schemaType} Schema Ready`
                    : `${schemaType} Missing Required Properties`}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {validation.valid
                    ? validation.missingRecommended.length > 0
                      ? `Optional recommended fields empty: ${validation.missingRecommended.join(', ')}`
                      : 'All required and recommended Schema.org fields are populated.'
                    : `Required: ${validation.missingRequired.join(', ')}`}
                </p>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 cursor-pointer">
              <input
                type="checkbox"
                checked={wrapScriptTag}
                onChange={(e) => setWrapScriptTag(e.target.checked)}
                className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
              />
              Wrap &lt;script&gt;
            </label>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-800">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
              <Code2 className="w-4 h-4 text-teal-400" aria-hidden="true" />
              <span>{wrapScriptTag ? 'HTML Embed Snippet' : `${schemaType}.json`}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadJson}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                Download .json
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-950 bg-teal-400 hover:bg-teal-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {copied ? 'Copied!' : 'Copy JSON-LD'}
              </button>
            </div>
          </div>

          <pre className="p-5 font-mono text-xs leading-relaxed text-slate-100 overflow-x-auto max-h-[540px]">
            <code>{formattedOutput}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
