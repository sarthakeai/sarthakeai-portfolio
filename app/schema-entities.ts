export const SITE_URL = "https://sarthakeai.com";
export const PAYMENT_ACCEPTED = "Wise, PayPal, Bank Transfer, Upwork, Bitcoin, USDC";

export const VERIFIED_SAME_AS = [
  "https://www.instagram.com/sarthak.eai",
  "https://x.com/sarthakeai",
  "https://www.youtube.com/@sarthakeai",
  "https://www.linkedin.com/in/sarthakeai",
  "https://www.upwork.com/freelancers/~01a047caaf8c8ed5b6",
] as const;

export const PERSON_ID = `${SITE_URL}/#person`;
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export const PERSON_IMAGE_URL = `${SITE_URL}/sarthak-sharma-2026-hq.webp`;
export const ORGANIZATION_LOGO_URL = `${SITE_URL}/icon-512.png`;

export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: "Sarthak EAI",
    url: `${SITE_URL}/`,
    logo: {
      "@type": "ImageObject",
      url: ORGANIZATION_LOGO_URL,
      width: 512,
      height: 512,
    },
    email: "mailto:work@sarthakeai.com",
    founder: { "@id": PERSON_ID },
    sameAs: [...VERIFIED_SAME_AS],
  };
}

export function buildUnitPriceOffer({
  name,
  description,
  url,
  price,
  unitText,
  billingDuration,
  position,
}: {
  name: string;
  description?: string;
  url: string;
  price: number;
  unitText: string;
  billingDuration?: string;
  position?: number;
}) {
  return {
    "@type": "Offer",
    ...(position !== undefined ? { position } : {}),
    name,
    ...(description ? { description } : {}),
    url,
    availability: "https://schema.org/InStock",
    seller: { "@id": PERSON_ID },
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      price: String(price),
      priceCurrency: "USD",
      unitText,
      ...(billingDuration ? { billingDuration } : {}),
    },
  };
}
