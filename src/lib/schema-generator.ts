export type SupportedSchemaType = 'Article' | 'Product' | 'LocalBusiness' | 'FAQPage';

export interface ArticleInput {
  articleType: 'Article' | 'BlogPosting' | 'NewsArticle';
  headline: string;
  description: string;
  url: string;
  image: string;
  authorName: string;
  authorUrl: string;
  publisherName: string;
  publisherLogo: string;
  datePublished: string;
  dateModified: string;
}

export interface ProductInput {
  name: string;
  description: string;
  image: string;
  sku: string;
  brandName: string;
  url: string;
  price: string;
  priceCurrency: string;
  availability: 'InStock' | 'OutOfStock' | 'PreOrder' | 'BackOrder';
  ratingValue: string;
  reviewCount: string;
}

export interface LocalBusinessInput {
  businessType: string;
  name: string;
  description: string;
  url: string;
  telephone: string;
  priceRange: string;
  image: string;
  streetAddress: string;
  addressLocality: string;
  addressRegion: string;
  postalCode: string;
  addressCountry: string;
  latitude: string;
  longitude: string;
  opens: string;
  closes: string;
}

export interface FaqItemInput {
  question: string;
  answer: string;
}

export interface FaqPageInput {
  url: string;
  items: FaqItemInput[];
}

function cleanObject<T>(obj: T): T {
  if (Array.isArray(obj)) {
    return obj
      .map((item) => cleanObject(item))
      .filter((item) => item !== undefined && item !== null && item !== '') as unknown as T;
  }
  if (obj && typeof obj === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      if (value === undefined || value === null || value === '') continue;
      const cleaned = cleanObject(value);
      if (
        cleaned !== undefined &&
        cleaned !== null &&
        cleaned !== '' &&
        !(Array.isArray(cleaned) && cleaned.length === 0)
      ) {
        result[key] = cleaned;
      }
    }
    return result as T;
  }
  return obj;
}

export function buildArticleSchema(input: ArticleInput): Record<string, unknown> {
  return cleanObject({
    '@context': 'https://schema.org',
    '@type': input.articleType || 'Article',
    mainEntityOfPage: input.url
      ? {
          '@type': 'WebPage',
          '@id': input.url,
        }
      : undefined,
    headline: input.headline,
    description: input.description,
    image: input.image ? [input.image] : undefined,
    author: input.authorName
      ? {
          '@type': 'Person',
          name: input.authorName,
          url: input.authorUrl,
        }
      : undefined,
    publisher: input.publisherName
      ? {
          '@type': 'Organization',
          name: input.publisherName,
          logo: input.publisherLogo
            ? {
                '@type': 'ImageObject',
                url: input.publisherLogo,
              }
            : undefined,
        }
      : undefined,
    datePublished: input.datePublished,
    dateModified: input.dateModified || input.datePublished,
  });
}

export function buildProductSchema(input: ProductInput): Record<string, unknown> {
  const rating = Number.parseFloat(input.ratingValue);
  const reviews = Number.parseInt(input.reviewCount, 10);
  const hasRating = Number.isFinite(rating) && rating > 0 && Number.isFinite(reviews) && reviews > 0;

  return cleanObject({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: input.name,
    description: input.description,
    image: input.image ? [input.image] : undefined,
    sku: input.sku,
    brand: input.brandName
      ? {
          '@type': 'Brand',
          name: input.brandName,
        }
      : undefined,
    offers: {
      '@type': 'Offer',
      url: input.url,
      priceCurrency: input.priceCurrency || 'USD',
      price: input.price,
      availability: `https://schema.org/${input.availability || 'InStock'}`,
      itemCondition: 'https://schema.org/NewCondition',
    },
    aggregateRating: hasRating
      ? {
          '@type': 'AggregateRating',
          ratingValue: String(rating),
          reviewCount: String(reviews),
        }
      : undefined,
  });
}

export function buildLocalBusinessSchema(input: LocalBusinessInput): Record<string, unknown> {
  const lat = Number.parseFloat(input.latitude);
  const lng = Number.parseFloat(input.longitude);
  const hasGeo = Number.isFinite(lat) && Number.isFinite(lng);

  return cleanObject({
    '@context': 'https://schema.org',
    '@type': input.businessType || 'LocalBusiness',
    name: input.name,
    description: input.description,
    url: input.url,
    telephone: input.telephone,
    priceRange: input.priceRange,
    image: input.image,
    address: {
      '@type': 'PostalAddress',
      streetAddress: input.streetAddress,
      addressLocality: input.addressLocality,
      addressRegion: input.addressRegion,
      postalCode: input.postalCode,
      addressCountry: input.addressCountry,
    },
    geo: hasGeo
      ? {
          '@type': 'GeoCoordinates',
          latitude: lat,
          longitude: lng,
        }
      : undefined,
    openingHoursSpecification:
      input.opens && input.closes
        ? [
            {
              '@type': 'OpeningHoursSpecification',
              dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
              opens: input.opens,
              closes: input.closes,
            },
          ]
        : undefined,
  });
}

export function buildFaqPageSchema(input: FaqPageInput): Record<string, unknown> {
  return cleanObject({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    url: input.url,
    mainEntity: input.items
      .filter((item) => item.question.trim() && item.answer.trim())
      .map((item) => ({
        '@type': 'Question',
        name: item.question.trim(),
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer.trim(),
        },
      })),
  });
}

export interface SchemaValidationResult {
  valid: boolean;
  missingRequired: string[];
  missingRecommended: string[];
}

export function validateSchemaInput(
  type: SupportedSchemaType,
  data: ArticleInput | ProductInput | LocalBusinessInput | FaqPageInput,
): SchemaValidationResult {
  const missingRequired: string[] = [];
  const missingRecommended: string[] = [];

  if (type === 'Article') {
    const a = data as ArticleInput;
    if (!a.headline.trim()) missingRequired.push('Headline');
    if (!a.authorName.trim()) missingRequired.push('Author Name');
    if (!a.datePublished.trim()) missingRequired.push('Date Published');
    if (!a.image.trim()) missingRecommended.push('Image URL');
    if (!a.publisherName.trim()) missingRecommended.push('Publisher Name');
  } else if (type === 'Product') {
    const p = data as ProductInput;
    if (!p.name.trim()) missingRequired.push('Product Name');
    if (!p.price.trim()) missingRequired.push('Offer Price');
    if (!p.image.trim()) missingRecommended.push('Product Image URL');
    if (!p.sku.trim()) missingRecommended.push('SKU');
    if (!p.brandName.trim()) missingRecommended.push('Brand Name');
  } else if (type === 'LocalBusiness') {
    const b = data as LocalBusinessInput;
    if (!b.name.trim()) missingRequired.push('Business Name');
    if (!b.streetAddress.trim() || !b.addressLocality.trim()) missingRequired.push('Street & City Address');
    if (!b.telephone.trim()) missingRecommended.push('Telephone');
    if (!b.url.trim()) missingRecommended.push('Website URL');
  } else if (type === 'FAQPage') {
    const f = data as FaqPageInput;
    const validPairs = f.items.filter((i) => i.question.trim() && i.answer.trim());
    if (validPairs.length === 0) missingRequired.push('At least 1 Question & Answer pair');
    if (!f.url.trim()) missingRecommended.push('Page URL');
  }

  return {
    valid: missingRequired.length === 0,
    missingRequired,
    missingRecommended,
  };
}
