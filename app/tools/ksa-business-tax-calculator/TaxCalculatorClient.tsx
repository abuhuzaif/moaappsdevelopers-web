// Destination: app/tools/ksa-business-tax-calculator/TaxCalculatorClient.tsx
'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore';
// NOTE: adjust this import if your Firebase file lives elsewhere
import { auth, db } from '@/lib/firebase';
import styles from './tax.module.css';
import { TAX_FAQ } from './faqData';

const ADMIN_EMAILS = ['myksaconnect@gmail.com', 'abuman.moa@gmail.com', 'abuhuzaif@gmail.com'];

const INCOME_TAX_RATE = 0.2; // on non-Saudi / non-GCC share of profit
const ZAKAT_RATE = 0.025; // on Saudi / GCC share of the Zakat base
const VAT_RATE = 0.15;
const VAT_MANDATORY = 375_000;
const VAT_VOLUNTARY = 187_500;

type VatKind = 'standard' | 'zero' | 'mixed' | 'exempt';

const BUSINESS_TYPES: Record<string, { label: string; kind: VatKind; note: string }> = {
  general: {
    label: 'General trading / Clothing / Electronics shop',
    kind: 'standard',
    note: 'Standard 15% VAT on all sales. Shelf and display prices shown to customers must include VAT.',
  },
  grocery: {
    label: 'Grocery / Supermarket / Baqala',
    kind: 'standard',
    note: 'Food items are also 15% VAT in Saudi Arabia. Tobacco, energy drinks and sugary drinks carry Excise Tax, which is paid by the importer or factory — you buy them at excise-inclusive prices. If you import them yourself, you must register for Excise Tax with ZATCA.',
  },
  restaurant: {
    label: 'Restaurant / Cafeteria / Hotel (food)',
    kind: 'standard',
    note: '15% VAT on food and drinks (dine-in, takeaway and delivery). Menu prices shown to customers must include VAT, and VAT-registered restaurants must issue ZATCA-compliant e-invoices (FATOORAH). Baladiya licence and health certificates for staff are also required.',
  },
  services: {
    label: 'Services / Contracting / IT / Maintenance',
    kind: 'standard',
    note: 'Standard 15% VAT on services provided inside Saudi Arabia. Services to clients outside the GCC may qualify for 0% — check the ZATCA guideline.',
  },
  transportLocal: {
    label: 'Local transport (within KSA)',
    kind: 'standard',
    note: 'Passenger and goods transport inside Saudi Arabia is standard-rated at 15% VAT.',
  },
  transportIntl: {
    label: 'International transport (goods / passengers)',
    kind: 'zero',
    note: 'International transport is zero-rated (0% VAT). You charge no VAT, but if registered you can reclaim the VAT you paid on purchases. A business making only zero-rated sales is not forced to register, but registering allows refunds.',
  },
  export: {
    label: 'Export of goods outside the GCC',
    kind: 'zero',
    note: 'Exports outside the GCC are zero-rated (0% VAT) with proof of export. If registered, VAT paid on purchases can be reclaimed. Local sales inside KSA are still 15%.',
  },
  pharmacy: {
    label: 'Pharmacy / Medical supplies',
    kind: 'mixed',
    note: 'Medicines and medical equipment listed by the Ministry of Health are zero-rated (0%). Cosmetics, baby products, supplements and other items are 15%. Enter the share of your sales that are MOH-listed items.',
  },
  residentialRent: {
    label: 'Residential property rental',
    kind: 'exempt',
    note: 'Renting homes for living is VAT-exempt: no VAT is charged and VAT paid on expenses cannot be reclaimed (it becomes a cost). Hotels, furnished short-stay and commercial rentals are NOT exempt — they are 15%.',
  },
};

const fmt = (n: number) =>
  n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

const num = (s: string) => {
  const v = parseFloat(s.replace(/,/g, ''));
  return Number.isFinite(v) ? v : 0;
};

export default function TaxCalculatorClient({ initialPublic = false }: { initialPublic?: boolean }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  // When the server already knows the page is public, render it straight away
  // (server-side HTML = good for Google). Otherwise wait for the live check.
  const [isPublic, setIsPublic] = useState<boolean | null>(initialPublic ? true : null);
  const [saving, setSaving] = useState(false);

  const isAdmin = !!user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase());

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const ref = doc(db, 'siteSettings', 'taxCalculator');
    const unsub = onSnapshot(
      ref,
      (snap) => setIsPublic(snap.exists() && snap.data()?.isPublic === true),
      () => setIsPublic(false) // on any error keep the page hidden
    );
    return () => unsub();
  }, []);

  const toggleVisibility = async () => {
    if (!isAdmin || isPublic === null) return;
    const next = !isPublic;
    const ok = window.confirm(
      next
        ? 'Make this page PUBLIC? Everyone will be able to see it.'
        : 'HIDE this page from the public? Only admins will see it.'
    );
    if (!ok) return;
    setSaving(true);
    try {
      await setDoc(
        doc(db, 'siteSettings', 'taxCalculator'),
        { isPublic: next, updatedAt: serverTimestamp(), updatedBy: user?.email ?? '' },
        { merge: true }
      );
    } catch (e) {
      alert('Could not update visibility. Check Firestore rules.');
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  if (isPublic === null || (isPublic === false && !authReady)) {
    return <div className={styles.loading}>Loading…</div>;
  }

  if (!isPublic && !isAdmin) {
    return (
      <div className={styles.notFound}>
        <h1>404</h1>
        <p>This page could not be found.</p>
        <Link href="/tools" className={styles.link}>
          Go to Tools
        </Link>
      </div>
    );
  }

  return (
    <main className={styles.wrap}>
      {isAdmin && (
        <div className={`${styles.adminBar} ${isPublic ? styles.adminPublic : styles.adminHidden}`}>
          <span>
            <strong>Admin:</strong> this page is{' '}
            <strong>{isPublic ? 'PUBLIC (visible to everyone)' : 'HIDDEN (only admins can see it)'}</strong>
          </span>
          <button onClick={toggleVisibility} disabled={saving} className={styles.adminBtn}>
            {saving ? 'Saving…' : isPublic ? 'Hide from public' : 'Make public'}
          </button>
        </div>
      )}
      <Calculator />
    </main>
  );
}

function Calculator() {
  const [sales, setSales] = useState('');
  const [expenses, setExpenses] = useState('');
  const [vatPurchases, setVatPurchases] = useState('');
  const [foreignPct, setForeignPct] = useState('100');
  const [zakatBase, setZakatBase] = useState('');
  const [voluntaryVat, setVoluntaryVat] = useState(false);
  const [businessType, setBusinessType] = useState('general');
  const [zeroPct, setZeroPct] = useState('60');

  const r = useMemo(() => {
    const s = Math.max(0, num(sales));
    const e = Math.max(0, num(expenses));
    const p = Math.max(0, num(vatPurchases));
    const foreign = Math.min(100, Math.max(0, num(foreignPct)));
    const saudi = 100 - foreign;
    const zb = Math.max(0, num(zakatBase));

    const netProfit = s - e;
    const incomeTax = netProfit > 0 ? netProfit * (foreign / 100) * INCOME_TAX_RATE : 0;
    const zakat = saudi > 0 ? zb * (saudi / 100) * ZAKAT_RATE : 0;

    const kind = BUSINESS_TYPES[businessType].kind;
    const zp = Math.min(100, Math.max(0, num(zeroPct))) / 100;
    const standardSales = kind === 'standard' ? s : kind === 'mixed' ? s * (1 - zp) : 0;

    type VatStatus = 'mandatory' | 'voluntary' | 'not-eligible' | 'zero-optional' | 'exempt';
    let vatStatus: VatStatus;
    if (kind === 'exempt') vatStatus = 'exempt';
    else if (s > VAT_MANDATORY) vatStatus = kind === 'zero' ? 'zero-optional' : 'mandatory';
    else if (s > VAT_VOLUNTARY) vatStatus = 'voluntary';
    else vatStatus = 'not-eligible';

    const vatRegistered =
      vatStatus === 'mandatory' ||
      ((vatStatus === 'voluntary' || vatStatus === 'zero-optional') && voluntaryVat);
    const outputVat = vatRegistered ? standardSales * VAT_RATE : 0;
    const inputVat = vatRegistered ? p * VAT_RATE : 0;
    const netVat = outputVat - inputVat;
    const unrecoverableVat = kind === 'exempt' ? p * VAT_RATE : 0;

    const directTax = incomeTax + zakat;
    const profitAfterTax = netProfit - directTax;
    const effectiveRate = netProfit > 0 ? (directTax / netProfit) * 100 : 0;

    return {
      s, foreign, saudi, netProfit, incomeTax, zakat, vatStatus, vatRegistered, kind,
      standardSales, outputVat, inputVat, netVat, unrecoverableVat, directTax, profitAfterTax,
      effectiveRate,
    };
  }, [sales, expenses, vatPurchases, foreignPct, zakatBase, voluntaryVat, businessType, zeroPct]);

  const bt = BUSINESS_TYPES[businessType];

  return (
    <>
      <header className={styles.hero}>
        <h1>Saudi Arabia Business Tax Calculator — VAT, Zakat &amp; Income Tax</h1>
        <p>
          Estimate Income Tax, Zakat and VAT for a business in Saudi Arabia — built for expatriate
          investors and business owners.
        </p>
      </header>

      <div className={styles.warning}>
        <strong className={styles.importantLabel}>⚠ Important:</strong> Running your own business under a Saudi person&apos;s name or CR
        (<em>Tasattur</em> / commercial concealment) is illegal in Saudi Arabia. Penalties can include up
        to 5 years in prison, fines up to SAR 5 million, closure of the business and cancellation of
        the CR. The legal route for expatriates is registering as a foreign investor with MISA.
      </div>

      <section className={styles.grid}>
        <div className={styles.card}>
          <h2>Your business figures (yearly, SAR)</h2>

          <label className={styles.field}>
            <span>Business type</span>
            <select
              className={styles.select}
              value={businessType}
              onChange={(e) => {
                setBusinessType(e.target.value);
                setVoluntaryVat(false);
              }}
            >
              {Object.entries(BUSINESS_TYPES).map(([key, b]) => (
                <option key={key} value={key}>
                  {b.label}
                </option>
              ))}
            </select>
          </label>
          <p className={styles.typeNote}>
            <strong>
              {bt.kind === 'standard' && 'VAT 15%'}
              {bt.kind === 'zero' && 'VAT 0% (zero-rated)'}
              {bt.kind === 'mixed' && 'VAT 0% + 15% (mixed)'}
              {bt.kind === 'exempt' && 'VAT exempt'}
              {' — '}
            </strong>
            {bt.note}
          </p>

          {bt.kind === 'mixed' && (
            <label className={styles.field}>
              <span>% of sales that are MOH-listed medicines / medical equipment (0% VAT)</span>
              <input inputMode="decimal" value={zeroPct} onChange={(e) => setZeroPct(e.target.value)} placeholder="60" />
            </label>
          )}

          <label className={styles.field}>
            <span>Annual sales / revenue (excluding VAT)</span>
            <input inputMode="decimal" value={sales} onChange={(e) => setSales(e.target.value)} placeholder="e.g. 500000" />
          </label>

          <label className={styles.field}>
            <span>Annual deductible expenses (rent, salaries, stock, etc.)</span>
            <input inputMode="decimal" value={expenses} onChange={(e) => setExpenses(e.target.value)} placeholder="e.g. 380000" />
          </label>

          <label className={styles.field}>
            <span>Purchases on which you paid VAT (for VAT input credit)</span>
            <input inputMode="decimal" value={vatPurchases} onChange={(e) => setVatPurchases(e.target.value)} placeholder="e.g. 200000" />
          </label>

          <label className={styles.field}>
            <span>Foreign (non-Saudi / non-GCC) ownership %</span>
            <input inputMode="decimal" value={foreignPct} onChange={(e) => setForeignPct(e.target.value)} placeholder="100" />
            <small>Saudi / GCC share: {fmt(r.saudi)}%</small>
          </label>

          {r.saudi > 0 && (
            <label className={styles.field}>
              <span>Zakat base (approx. capital + retained profits + long-term liabilities − fixed assets)</span>
              <input inputMode="decimal" value={zakatBase} onChange={(e) => setZakatBase(e.target.value)} placeholder="e.g. 300000" />
              <small>Zakat is calculated on the Zakat base (net worth), not on profit. Ask your accountant for the exact figure.</small>
            </label>
          )}

          {(r.vatStatus === 'voluntary' || r.vatStatus === 'zero-optional') && (
            <label className={styles.check}>
              <input type="checkbox" checked={voluntaryVat} onChange={(e) => setVoluntaryVat(e.target.checked)} />
              <span>I have registered for VAT</span>
            </label>
          )}
        </div>

        <div className={styles.card}>
          <h2>Estimated result</h2>

          <Row label="Net profit" value={r.netProfit} />
          <Row label={`Income tax (20% × ${fmt(r.foreign)}% foreign share)`} value={r.incomeTax} />
          {r.saudi > 0 && <Row label={`Zakat (2.5% × ${fmt(r.saudi)}% Saudi/GCC share)`} value={r.zakat} />}
          <Row label="Total Income Tax + Zakat" value={r.directTax} strong />
          <Row label="Profit after tax" value={r.profitAfterTax} />
          <p className={styles.muted}>Effective rate on profit: {fmt(r.effectiveRate)}%</p>

          <hr className={styles.hr} />

          <h3>
            VAT{' '}
            {r.kind === 'standard' && '(15%)'}
            {r.kind === 'zero' && '(0% – zero-rated)'}
            {r.kind === 'mixed' && '(0% + 15% mixed)'}
            {r.kind === 'exempt' && '(exempt)'}
          </h3>
          <p className={styles.badgeLine}>
            {r.vatStatus === 'mandatory' && <span className={styles.badgeRed}>VAT registration is MANDATORY (sales above SAR 375,000)</span>}
            {r.vatStatus === 'voluntary' && <span className={styles.badgeGold}>VAT registration is OPTIONAL (sales SAR 187,500 – 375,000)</span>}
            {r.vatStatus === 'zero-optional' && <span className={styles.badgeGold}>Only zero-rated sales: registration not forced, but registering lets you reclaim VAT</span>}
            {r.vatStatus === 'not-eligible' && <span className={styles.badgeGrey}>Not eligible for VAT registration (sales below SAR 187,500)</span>}
            {r.vatStatus === 'exempt' && <span className={styles.badgeGrey}>VAT-exempt activity — no VAT registration for these sales</span>}
          </p>
          {r.kind === 'exempt' ? (
            <>
              <Row label="VAT charged to tenants" value={0} />
              <Row label="VAT paid on purchases (cannot be reclaimed)" value={r.unrecoverableVat} strong />
              <p className={styles.muted}>
                Because the activity is exempt, the VAT you pay on expenses is a real cost to your business.
              </p>
            </>
          ) : r.vatRegistered ? (
            <>
              {r.kind === 'mixed' && <Row label="Sales at 15% (non-MOH items)" value={r.standardSales} />}
              <Row label="VAT collected from customers (output)" value={r.outputVat} />
              <Row label="VAT paid on purchases (input)" value={-r.inputVat} />
              <Row label={r.netVat >= 0 ? 'Net VAT payable to ZATCA' : 'VAT refundable from ZATCA'} value={Math.abs(r.netVat)} strong />
              <p className={styles.muted}>
                VAT is collected from customers on top of your price — it is not a cost from your profit.
                Businesses under SAR 40 million file VAT returns quarterly.
              </p>
            </>
          ) : (
            <p className={styles.muted}>No VAT to charge or file at this level.</p>
          )}
        </div>
      </section>

      <section className={styles.card}>
        <h2>How business tax works in Saudi Arabia</h2>
        <div className={styles.prose}>
          <p>
            Every business in Saudi Arabia deals with up to three taxes, all administered by ZATCA
            (Zakat, Tax and Customs Authority):
          </p>
          <ul>
            <li>
              <strong>Corporate income tax (20%)</strong> on net profit, for the share owned by non-Saudi,
              non-GCC investors — this is what most expatriate business owners pay.
            </li>
            <li>
              <strong>Zakat (2.5%)</strong> on the Zakat base (net worth), for the share owned by Saudi or
              GCC nationals.
            </li>
            <li>
              <strong>VAT (15%)</strong> collected from customers and paid to ZATCA once sales cross
              SAR 375,000 a year. Exports, international transport and listed medicines are 0%, while
              residential rent is exempt.
            </li>
          </ul>
          <p>
            Choose your business type above — restaurant, grocery, trading shop, services, transport,
            export, pharmacy or residential rental — and enter your yearly figures to see an instant
            estimate of income tax, Zakat and net VAT payable.
          </p>
        </div>
      </section>

      <section className={styles.card}>
        <h2>Steps to set up a business legally as an expatriate</h2>
        <ol className={styles.steps}>
          <li><strong>MISA registration</strong> — register as a foreign investor with the Ministry of Investment.</li>
          <li><strong>Commercial Registration (CR)</strong> — through the Ministry of Commerce / Saudi Business Center.</li>
          <li><strong>Chamber of Commerce &amp; Baladiya (municipal) licence</strong>.</li>
          <li><strong>ZATCA registration</strong> — income tax / Zakat, and VAT when required.</li>
          <li><strong>Corporate bank account</strong>, then GOSI, Qiwa and Saudization compliance for staff.</li>
        </ol>
      </section>

      <section className={styles.card}>
        <h2>Official websites</h2>
        <ul className={styles.links}>
          <li><a href="https://misa.gov.sa" target="_blank" rel="noopener noreferrer">MISA – Ministry of Investment</a></li>
          <li><a href="https://business.sa" target="_blank" rel="noopener noreferrer">Saudi Business Center (CR)</a></li>
          <li><a href="https://mc.gov.sa" target="_blank" rel="noopener noreferrer">Ministry of Commerce</a></li>
          <li><a href="https://zatca.gov.sa" target="_blank" rel="noopener noreferrer">ZATCA – Zakat, Tax and Customs Authority</a></li>
          <li><a href="https://www.gosi.gov.sa" target="_blank" rel="noopener noreferrer">GOSI</a></li>
          <li><a href="https://qiwa.sa" target="_blank" rel="noopener noreferrer">Qiwa</a></li>
        </ul>
      </section>

      <section className={styles.card}>
        <h2>Frequently asked questions</h2>
        <div className={styles.faq}>
          {TAX_FAQ.map((f) => (
            <details key={f.q} className={styles.faqItem}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className={styles.disclaimer} role="note">
        <h2 className={styles.disclaimerTitle}>⚠ Important notice — please read</h2>
        <ul>
          <li>
            This calculator gives a <strong>rough estimate only</strong>. It is <strong>not legal or
            tax advice</strong>.
          </li>
          <li>
            Rules, rates and allowable expenses differ by business activity and{' '}
            <strong>can change at any time</strong>.
          </li>
          <li>
            Zakat here uses 2.5% (Hijri year); for a Gregorian year ZATCA applies a slightly higher rate.
          </li>
          <li>
            <strong>Always confirm with a licensed Saudi accountant or ZATCA before filing.</strong>
          </li>
        </ul>
      </section>
    </>
  );
}

function Row({ label, value, strong }: { label: string; value: number; strong?: boolean }) {
  return (
    <div className={`${styles.row} ${strong ? styles.rowStrong : ''}`}>
      <span>{label}</span>
      <span>SAR {fmt(value)}</span>
    </div>
  );
}
