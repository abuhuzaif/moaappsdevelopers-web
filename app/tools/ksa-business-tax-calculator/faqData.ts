// Destination: app/tools/ksa-business-tax-calculator/faqData.ts
// Used for both the visible FAQ section and the FAQPage JSON-LD (they must match for Google).

export const TAX_FAQ: { q: string; a: string }[] = [
  {
    q: 'How much income tax does an expatriate business owner pay in Saudi Arabia?',
    a: 'A company or business owned by non-Saudi, non-GCC investors pays corporate income tax of 20% on its net adjusted profit, in proportion to the foreign ownership share. For example, a business with SAR 100,000 net profit and 100% foreign ownership pays about SAR 20,000 income tax.',
  },
  {
    q: 'Do Saudi or GCC partners pay income tax?',
    a: 'No. The share owned by Saudi and GCC nationals pays Zakat instead of income tax. Zakat is 2.5% of the Zakat base (roughly the net worth of the business), not of the profit. A mixed company pays income tax on the foreign share and Zakat on the Saudi/GCC share.',
  },
  {
    q: 'When does a business have to register for VAT in Saudi Arabia?',
    a: 'VAT registration with ZATCA is mandatory when annual taxable sales exceed SAR 375,000. Between SAR 187,500 and SAR 375,000 registration is optional, and below SAR 187,500 a business cannot register.',
  },
  {
    q: 'Is VAT the same for every type of business?',
    a: 'Most goods and services — including food, groceries, restaurants, clothing, services and local transport — are charged 15% VAT. Exports outside the GCC, international transport and Ministry of Health listed medicines are zero-rated (0%). Residential rent and certain financial services are exempt.',
  },
  {
    q: 'Do restaurants in Saudi Arabia charge VAT?',
    a: 'Yes. Restaurants, cafeterias and takeaways charge 15% VAT on food and drinks. Prices shown on the menu must include VAT, and VAT-registered restaurants must issue ZATCA-compliant electronic invoices (FATOORAH).',
  },
  {
    q: 'How often are VAT returns filed?',
    a: 'Businesses with annual taxable sales up to SAR 40 million file VAT returns quarterly. Larger businesses file monthly. Returns and payment are due by the end of the month following the tax period.',
  },
  {
    q: "Can an expatriate run a business using a Saudi person's CR?",
    a: 'No. Running your own business under a Saudi citizen\'s name or Commercial Registration is called Tasattur (commercial concealment) and is illegal. Penalties can include up to 5 years in prison, fines up to SAR 5 million, closure of the business and cancellation of the CR.',
  },
  {
    q: 'How can an expatriate legally own a business in Saudi Arabia?',
    a: 'The legal route is to register as a foreign investor with the Ministry of Investment (MISA), then obtain a Commercial Registration (CR) from the Ministry of Commerce, a Chamber of Commerce and municipal (Baladiya) licence, register with ZATCA for tax, open a corporate bank account, and comply with GOSI, Qiwa and Saudization rules.',
  },
];
