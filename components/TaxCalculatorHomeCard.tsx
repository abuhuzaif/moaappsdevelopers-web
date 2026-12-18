// Destination: components/TaxCalculatorHomeCard.tsx
// Home page promo card for the Saudi Arabia Business Tax Calculator.
// Follows the same admin switch (siteSettings/taxCalculator.isPublic):
//   - public  → everyone sees the card
//   - hidden  → only admins see it, with a "Hidden" tag
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/useAuth';
import styles from './TaxCalculatorHomeCard.module.css';

const ADMIN_EMAILS = ['myksaconnect@gmail.com', 'abuman.moa@gmail.com', 'abuhuzaif@gmail.com'];

export default function TaxCalculatorHomeCard() {
  const { user } = useAuth();
  const [isPublic, setIsPublic] = useState(false);
  const isAdmin = !!user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase());

  useEffect(() => {
    return onSnapshot(
      doc(db, 'siteSettings', 'taxCalculator'),
      (snap) => setIsPublic(snap.exists() && snap.data()?.isPublic === true),
      () => setIsPublic(false)
    );
  }, []);

  if (!isPublic && !isAdmin) return null;

  return (
    <section className={styles.wrap} aria-label="Saudi Arabia Business Tax Calculator">
      <Link href="/tools/ksa-business-tax-calculator" className={styles.card}>
        <div className={styles.icon} aria-hidden="true">🧾</div>
        <div className={styles.text}>
          <span className={styles.badge}>NEW · FREE TOOL</span>
          {!isPublic && <span className={styles.hiddenTag}>Hidden – admins only</span>}
          <h2 className={styles.title}>Saudi Arabia Business Tax Calculator</h2>
          <p className={styles.desc}>
            Running a business in Saudi Arabia? Estimate your 20% income tax, 2.5% Zakat and 15% VAT
            by business type — restaurant, grocery, trading, transport and more.
          </p>
        </div>
        <span className={styles.cta}>Calculate now →</span>
      </Link>
    </section>
  );
}
