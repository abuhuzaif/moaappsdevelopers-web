import { AdGrid, type LandingAd } from "@/components/ksa/LandingParts";

/**
 * "Load more ads" for the city / category pages — no JavaScript needed.
 * Every ad is already in the page HTML (good for Google), but the extra ones sit in
 * closed <details> blocks, so their photos don't load until the visitor taps.
 * Each tap shows the next STEP ads and a new "Load more" button under them.
 */
const STEP = 60;

export default function MoreAds({ ads }: { ads: LandingAd[] }) {
  if (!ads.length) return null;
  const now = ads.slice(0, STEP);
  const rest = ads.slice(STEP);
  return (
    <details className="ksa-more">
      <summary>
        Load more ads ↓ <small>({ads.length} more)</small>
      </summary>
      <div style={{ marginTop: 16 }}>
        <AdGrid ads={now} />
      </div>
      <MoreAds ads={rest} />
    </details>
  );
}

/** Styles for the button — render once per page. */
export function MoreAdsStyles() {
  return (
    <style>{`
      .ksa-more { margin-top: 18px; }
      .ksa-more > summary {
        list-style: none; cursor: pointer; display: block; width: fit-content; margin: 0 auto;
        padding: 11px 22px; border-radius: 999px; border: 1.5px solid #005744;
        background: #fff; color: #005744; font-weight: 800; font-size: 14px;
      }
      .ksa-more > summary::-webkit-details-marker { display: none; }
      .ksa-more > summary:hover { background: #005744; color: #fff; }
      .ksa-more > summary small { font-weight: 700; opacity: .8; }
      .ksa-more[open] > summary { display: none; }
    `}</style>
  );
}
