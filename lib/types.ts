// Mirrors lib/models/listing_model.dart from the Flutter app, so the
// website reads the exact same Firestore documents the app writes.
export interface Listing {
  id: string;
  category: string;
  subCategory: string;
  city: string;
  title: string;
  description: string;
  price: number;
  negotiable?: boolean;
  /** "per month", "per 3 months", "per 6 months", "per year", "Fixed price" (post form chips) */
  priceNote?: string | null;
  /** Only for "Looking for Job" ads — short facts the job seeker picked in the form. */
  seekerInfo?: SeekerInfo | null;
  /** English translation of an Arabic ad (added by the translateAd Cloud Function). */
  titleEn?: string | null;
  descriptionEn?: string | null;
  views?: number;
  location: string;
  phone: string;
  imageUrls: string[];
  userId: string;
  userName: string;
  userPhoto?: string | null;
  userEmail?: string | null;
  isFeatured?: boolean;
  status: string;
  createdAt?: { seconds: number; nanoseconds: number } | null;
}

export interface SeekerInfo {
  experience?: string | null; // "0-1 yrs" | "1-3 yrs" | "3-5 yrs" | "5+ yrs"
  iqamaTransferable?: string | null; // "Yes" | "No"
  saudiLicence?: string | null; // "Yes" | "No"
  available?: string | null; // "Immediately" | "Within 1 month"
  languages?: string[] | null;
}

/** Job-seeker facts as short badges: ["5+ yrs experience", "Iqama transferable", …]. */
export function seekerBadges(info?: SeekerInfo | null): string[] {
  if (!info) return [];
  const out: string[] = [];
  if (info.experience) out.push(`${info.experience} experience`);
  if (info.iqamaTransferable === "Yes") out.push("Iqama transferable");
  if (info.iqamaTransferable === "No") out.push("Iqama not transferable");
  if (info.saudiLicence === "Yes") out.push("Saudi driving licence");
  if (info.available === "Immediately") out.push("Available immediately");
  else if (info.available) out.push(`Available ${info.available.toLowerCase()}`);
  if (info.languages?.length) out.push(`Speaks ${info.languages.join(", ")}`);
  return out;
}

type PriceInfo = {
  category?: string;
  subCategory?: string;
  price?: number | null;
  negotiable?: boolean;
  priceNote?: string | null;
};

const isJob = (l: PriceInfo) => l.category === "Jobs" || (l.category === "Classifieds" && l.subCategory === "Jobs");
/** Job seekers: the price is the salary they expect. */
const isSeeker = (l: PriceInfo) => l.category === "Looking for Job";

/** What to show when an ad has no price — depends on the category ("" = show nothing). */
export function noPriceLabel(l: PriceInfo): string {
  if (isJob(l)) return "Now Hiring";
  if (isSeeker(l)) return "Available for Work";
  if (l.category === "Community") return "";
  if (l.category === "Services") return "Get a Quote";
  if (l.category === "Housing") return "Rent on Request";
  if (l.category === "Classifieds" && l.subCategory === "Restaurants") return "View Menu & Order";
  return "Ask for Price";
}

/** Price period from the ad's priceNote → text after "SAR". null = no period chosen. */
function periodSuffix(note?: string | null): string | null {
  const t = (note ?? "").trim().toLowerCase();
  if (!t) return null;
  if (t === "fixed price") return "";
  if (t === "per month") return "/month";
  if (t === "per year") return "/year";
  if (t === "per day") return "/day";
  if (t === "per hour") return "/hour";
  const m = t.match(/^per (\d+) months?$/);
  if (m) return ` / ${m[1]} months`;
  return ` ${note!.trim()}`; // anything else the poster typed
}

/**
 * "1,500 SAR", "2,000 SAR/month", "1,800 SAR / 6 months", "24,000 SAR/year".
 * Uses the period the poster chose (priceNote); without one, rent and salaries
 * default to "/month" as before. No price → the category's no-price label.
 */
export function priceTag(l: PriceInfo): string {
  const n = typeof l.price === "number" ? l.price : 0;
  if (!(n > 0)) return noPriceLabel(l);
  const chosen = periodSuffix(l.priceNote);
  const suffix = chosen ?? (l.category === "Housing" || isJob(l) || isSeeker(l) ? "/month" : "");
  const tag = `${Math.round(n).toLocaleString("en-US")} SAR${suffix}`;
  return isSeeker(l) ? `Expected ${tag}` : tag;
}

/** Price on cards and the ad page ("" for a Community ad without a price). */
export function formattedPrice(l: Listing): string {
  return l.negotiable ? noPriceLabel(l) : priceTag(l);
}