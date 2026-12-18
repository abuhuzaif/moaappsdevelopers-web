// Destination: lib/taxCalculatorVisibility.ts
// Server-side check of the admin switch siteSettings/taxCalculator { isPublic }.
// Used by the page (metadata + JSON-LD) and the sitemap. Cached for 60 seconds.

const PROJECT_ID = 'riyadhconnect-9520a';
const SETTINGS_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/siteSettings/taxCalculator`;

export const TAX_CALCULATOR_PATH = '/tools/ksa-business-tax-calculator';
export const SITE_URL = 'https://www.myksaconnect.com';

export async function isTaxCalculatorPublic(): Promise<boolean> {
  try {
    const res = await fetch(SETTINGS_URL, { next: { revalidate: 60 } });
    if (!res.ok) return false;
    const data = await res.json();
    return data?.fields?.isPublic?.booleanValue === true;
  } catch {
    return false;
  }
}
