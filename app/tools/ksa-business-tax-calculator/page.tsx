// Destination: app/tools/ksa-business-tax-calculator/page.tsx
import type { Metadata } from 'next';
import TaxCalculatorClient from './TaxCalculatorClient';
import { TAX_FAQ } from './faqData';
import { isTaxCalculatorPublic, SITE_URL, TAX_CALCULATOR_PATH } from '@/lib/taxCalculatorVisibility';

const PAGE_URL = `${SITE_URL}${TAX_CALCULATOR_PATH}`;
const TITLE = 'Saudi Arabia Business Tax Calculator – VAT, Zakat & Income Tax';
const DESCRIPTION =
  'Free Saudi Arabia business tax calculator for expatriates: estimate 20% income tax, 2.5% Zakat and 15% VAT by business type (restaurant, grocery, trading, transport, export, pharmacy). ZATCA VAT thresholds, MISA steps and FAQs.';

export async function generateMetadata(): Promise<Metadata> {
  const isPublic = await isTaxCalculatorPublic();
  return {
    title: TITLE,
    description: DESCRIPTION,
    keywords: [
      'Saudi Arabia business tax calculator',
      'Saudi business tax calculator',
      'KSA VAT calculator',
      'Saudi VAT 15% calculator',
      'Zakat calculator Saudi Arabia',
      'Saudi income tax for expats',
      'expat business Saudi Arabia',
      'foreign investor tax Saudi',
      'ZATCA VAT registration threshold',
      'restaurant VAT Saudi Arabia',
      'MISA foreign investor registration',
      'Tasattur commercial concealment',
      'corporate income tax Saudi 20%',
    ],
    alternates: { canonical: PAGE_URL },
    robots: isPublic
      ? { index: true, follow: true, googleBot: { index: true, follow: true, 'max-snippet': -1 } }
      : { index: false, follow: false },
    openGraph: {
      type: 'website',
      url: PAGE_URL,
      title: TITLE,
      description: DESCRIPTION,
      siteName: 'MYKSA Connect',
      locale: 'en_US',
    },
    twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
  };
}

export default async function Page() {
  const isPublic = await isTaxCalculatorPublic();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: 'Saudi Arabia Business Tax Calculator',
        url: PAGE_URL,
        description: DESCRIPTION,
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'SAR' },
        publisher: { '@type': 'Organization', name: 'MYKSA Connect', url: SITE_URL },
        areaServed: { '@type': 'Country', name: 'Saudi Arabia' },
      },
      {
        '@type': 'FAQPage',
        mainEntity: TAX_FAQ.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
          { '@type': 'ListItem', position: 3, name: 'Saudi Arabia Business Tax Calculator', item: PAGE_URL },
        ],
      },
    ],
  };

  return (
    <>
      {isPublic && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <TaxCalculatorClient initialPublic={isPublic} />
    </>
  );
}
