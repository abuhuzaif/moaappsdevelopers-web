"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { doc, deleteDoc, updateDoc, increment, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import ExpiredAd from "./ExpiredAd";
import { track } from "@/lib/analytics";
import { Listing, formattedPrice, seekerBadges } from "@/lib/types";
import { timeAgo } from "@/lib/timeago";
import { useAuth } from "@/lib/useAuth";
import { ADMIN_EMAILS, isAdmin } from "@/lib/admin";
import { safetyTipFor } from "@/lib/safetyTips";
import { phoneDisplay, phoneDigits } from "@/lib/contactPhone";

const IS_KSA_CONNECT_SITE = process.env.NEXT_PUBLIC_SITE_MODE === "ksaconnect";

// Brand logos for the "live in N places" box
function BrandIcon({ name }: { name: "web" | "app" | "facebook" | "instagram" | "telegram" | "youtube" | "tiktok" }) {
  const size = 28;
  if (name === "web") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src="/ksa-logo.png" alt="" width={size} height={size} style={{ borderRadius: "50%", flex: "none" }} />;
  }
  if (name === "app") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: "none" }}>
        <rect width="24" height="24" rx="6" fill="#3DDC84" />
        <path
          fill="#fff"
          d="M7.2 10.2h9.6v5.6c0 .5-.4.9-.9.9h-.7v2c0 .5-.4.9-.9.9s-.9-.4-.9-.9v-2h-1.6v2c0 .5-.4.9-.9.9s-.9-.4-.9-.9v-2h-.7c-.5 0-.9-.4-.9-.9v-5.6zm-1.4 0c.5 0 .9.4.9.9v3.6c0 .5-.4.9-.9.9s-.9-.4-.9-.9v-3.6c0-.5.4-.9.9-.9zm12.4 0c.5 0 .9.4.9.9v3.6c0 .5-.4.9-.9.9s-.9-.4-.9-.9v-3.6c0-.5.4-.9.9-.9zM14.6 5.5l.8-1.4c.1-.1 0-.3-.1-.4-.1-.1-.3 0-.4.1l-.8 1.4c-.6-.3-1.3-.4-2.1-.4s-1.5.1-2.1.4l-.8-1.4c-.1-.1-.3-.2-.4-.1-.1.1-.2.3-.1.4l.8 1.4c-1.4.7-2.3 2-2.3 3.6h9.8c0-1.6-.9-2.9-2.3-3.6zM10 7.8a.5.5 0 1 1 0-1 .5.5 0 0 1 0 1zm4 0a.5.5 0 1 1 0-1 .5.5 0 0 1 0 1z"
        />
      </svg>
    );
  }
  if (name === "telegram") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: "none" }}>
        <circle cx="12" cy="12" r="12" fill="#229ED9" />
        <path fill="#fff" d="M5.4 11.7l11.6-4.5c.5-.2 1 .1.8.9l-2 9.3c-.1.6-.5.8-1.1.5l-3-2.2-1.4 1.4c-.2.2-.3.3-.6.3l.2-3.1 5.6-5.1c.2-.2 0-.3-.4-.1l-6.9 4.4-3-.9c-.6-.2-.7-.6.2-.9z" />
      </svg>
    );
  }
  if (name === "youtube") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: "none" }}>
        <rect width="24" height="24" rx="6" fill="#FF0000" />
        <path fill="#fff" d="M10 8.3v7.4l6.2-3.7z" />
      </svg>
    );
  }
  if (name === "tiktok") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: "none" }}>
        <rect width="24" height="24" rx="6" fill="#000" />
        <path fill="#25F4EE" transform="translate(-0.6 -0.4)" d="M15.6 6.6a3 3 0 0 1-.8-2h-2.2v9a1.9 1.9 0 1 1-1.9-1.9l.6.1V9.5l-.6-.1a4.2 4.2 0 1 0 4.2 4.2V9.1a5.2 5.2 0 0 0 3 1V7.9a3 3 0 0 1-2.3-1.3z" />
        <path fill="#FE2C55" transform="translate(0.6 0.4)" d="M15.6 6.6a3 3 0 0 1-.8-2h-2.2v9a1.9 1.9 0 1 1-1.9-1.9l.6.1V9.5l-.6-.1a4.2 4.2 0 1 0 4.2 4.2V9.1a5.2 5.2 0 0 0 3 1V7.9a3 3 0 0 1-2.3-1.3z" />
        <path fill="#fff" d="M15.6 6.6a3 3 0 0 1-.8-2h-2.2v9a1.9 1.9 0 1 1-1.9-1.9l.6.1V9.5l-.6-.1a4.2 4.2 0 1 0 4.2 4.2V9.1a5.2 5.2 0 0 0 3 1V7.9a3 3 0 0 1-2.3-1.3z" />
      </svg>
    );
  }
  if (name === "facebook") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: "none" }}>
        <circle cx="12" cy="12" r="12" fill="#1877F2" />
        <path fill="#fff" d="M13.4 19v-6h2l.3-2.4h-2.3V9.1c0-.7.2-1.2 1.2-1.2h1.2V5.8c-.2 0-1-.1-1.8-.1-1.8 0-3 1.1-3 3.1v1.8h-2V13h2v6h2.4z" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: "none" }}>
      <defs>
        <radialGradient id="igGrad" cx="30%" cy="107%" r="150%">
          <stop offset="0%" stopColor="#fdf497" />
          <stop offset="5%" stopColor="#fdf497" />
          <stop offset="45%" stopColor="#fd5949" />
          <stop offset="60%" stopColor="#d6249f" />
          <stop offset="90%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect width="24" height="24" rx="6" fill="url(#igGrad)" />
      <rect x="5.5" y="5.5" width="13" height="13" rx="4" fill="none" stroke="#fff" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="3.1" fill="none" stroke="#fff" strokeWidth="1.7" />
      <circle cx="16" cy="8" r="1" fill="#fff" />
    </svg>
  );
}

/** Ad text read on the server, shown in the first HTML (for Google) until the full ad loads in the browser. */
export type ListingPreview = { title: string; price: string; place: string; category: string; description: string };

export default function ListingDetailClient({ preview }: { preview?: ListingPreview }) {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const { user } = useAuth();

  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Remember visitors who came from Facebook/Instagram, so if they post an ad
  // we know the social channels brought them (saved as `source` on the ad).
  useEffect(() => {
    try {
      const qs = new URLSearchParams(window.location.search).get("utm_source");
      const ref = document.referrer.toLowerCase();
      const src = qs || (ref.includes("facebook.com") ? "facebook" : ref.includes("instagram.com") ? "instagram" : "");
      if (src && !sessionStorage.getItem("mk_src")) sessionStorage.setItem("mk_src", src.slice(0, 30));
    } catch {}
  }, []);
  const [activeImage, setActiveImage] = useState(0);
  // Click the photo → the complete photo, enlarged, in a popup over the page (page stays dimmed behind).
  const [bigOpen, setBigOpen] = useState(false);
  useEffect(() => {
    if (!bigOpen) return;
    const n = listing?.imageUrls?.length ?? 0;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBigOpen(false);
      if (n > 1 && e.key === "ArrowRight") setActiveImage((i) => (i + 1) % n);
      if (n > 1 && e.key === "ArrowLeft") setActiveImage((i) => (i - 1 + n) % n);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [bigOpen, listing?.imageUrls?.length]);
  const [deleting, setDeleting] = useState(false);

  // Live listener: the page updates by itself when Make.com writes back the
  // Facebook / Instagram post links (the "live in N places" box).
  useEffect(() => {
    if (!id) return;
    let counted = false;
    const unsub = onSnapshot(
      doc(db, "listings", id),
      (snap) => {
        if (!snap.exists()) {
          setListing(null);
          setError("This listing doesn't exist or has been removed.");
        } else {
          setError(null);
          setListing({ id: snap.id, ...snap.data() } as Listing);
          if (!counted) {
            counted = true;
            const key = `viewed_${id}`;
            if (!sessionStorage.getItem(key)) {
              sessionStorage.setItem(key, "1");
              updateDoc(doc(db, "listings", id), { views: increment(1) }).catch(() => {});
            }
          }
        }
        setLoading(false);
      },
      (err) => {
        setError(err.message ?? "Couldn't load this listing.");
        setLoading(false);
      }
    );
    return unsub;
  }, [id]);

  const canManage = !!user && !!listing && (user.uid === listing.userId || isAdmin(user));

  async function handleDelete() {
    if (!listing) return;
    if (!confirm("Delete this listing permanently? This can't be undone.")) return;
    setDeleting(true);
    try {
      await deleteDoc(doc(db, "listings", listing.id));
      router.push("/ksa-connect");
    } catch (err: any) {
      alert(err.message ?? "Couldn't delete this listing.");
      setDeleting(false);
    }
  }

  const listingSchema = listing
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: listing.title,
        description: listing.description || `${listing.subCategory} in ${listing.city} — ${listing.category} listing on KSA-Connect.`,
        image: listing.imageUrls?.length ? listing.imageUrls : undefined,
        category: `${listing.category} > ${listing.subCategory}`,
        url: `https://www.myksaconnect.com/ksa-connect/${listing.id}`,
        ...(!listing.negotiable && listing.price
          ? {
              offers: {
                "@type": "Offer",
                price: listing.price,
                priceCurrency: "SAR",
                availability: "https://schema.org/InStock",
                areaServed: listing.city,
                url: `https://www.myksaconnect.com/ksa-connect/${listing.id}`,
              },
            }
          : {}),
      }
    : null;

  return (
    <>
      {listingSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(listingSchema) }}
        />
      )}

      <nav className="nav container">
        <a href="/" className="brand">
          <div className="brand-badge">{IS_KSA_CONNECT_SITE ? "K" : "M"}</div>
          {IS_KSA_CONNECT_SITE ? "MYKSA-Connect" : "MOA Apps Developer's"}
        </a>
      </nav>

      <main className="container" style={{ maxWidth: 760, paddingBottom: 60 }}>
        <a href="/ksa-connect" style={{ display: "inline-block", margin: "20px 0", color: "var(--navy)", fontWeight: 600, fontSize: 14 }}>
          ← Back to listings
        </a>

        {canManage && (
          <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
            <a href={`/ksa-connect/post?edit=${listing!.id}`} className="btn btn-outline" style={{ fontSize: 13, padding: "8px 16px" }}>
              ✏️ Edit Listing
            </a>
            {user?.uid === listing!.userId && (() => {
              // Repost (owner only): once every 24 h (admins any time). Opens the post form prefilled.
              const c = listing!.createdAt as unknown;
              const ms =
                c && typeof (c as { toDate?: () => Date }).toDate === "function"
                  ? (c as { toDate: () => Date }).toDate().getTime()
                  : c instanceof Date
                    ? c.getTime()
                    : typeof c === "number"
                      ? c
                      : typeof c === "string"
                        ? Date.parse(c)
                        : 0;
              const wait = ms ? ms + 24 * 3600000 - Date.now() : 0;
              const ready = wait <= 0;
              const hours = Math.ceil(wait / 3600000);
              return ready ? (
                <a href={`/ksa-connect/post?repost=${listing!.id}`} className="btn btn-outline" style={{ fontSize: 13, padding: "8px 16px", borderColor: "#16a34a", color: "#15803d" }}>
                  🔁 Repost
                </a>
              ) : (
                <span className="btn" title={`You can repost this ad once every 24 hours`} style={{ fontSize: 13, padding: "8px 16px", background: "#f1f5f4", color: "#7b8a86", cursor: "default" }}>
                  🔁 Repost in {hours}h
                </span>
              );
            })()}
            <button onClick={handleDelete} disabled={deleting} className="btn" style={{ fontSize: 13, padding: "8px 16px", background: "#fee2e2", color: "#b91c1c", border: "1px solid #fecaca" }}>
              {deleting ? "Deleting…" : "🗑️ Delete"}
            </button>
            {isAdmin(user) && listing!.userId !== user?.uid && <span style={{ fontSize: 12, color: "var(--text-muted)", alignSelf: "center" }}>(admin mode)</span>}
          </div>
        )}

        {loading &&
          (preview ? (
            <div style={{ border: "2px solid #0b0b0b", boxShadow: "0 0 0 1.5px #d4a017", borderRadius: 16, padding: "clamp(12px, 3vw, 22px)", background: "#fff", margin: "6px 3px 0" }}>
              {preview.category && <span className="pill">{preview.category}</span>}
              <h1 style={{ fontSize: 24, margin: "12px 0 4px" }}>{preview.title}</h1>
              <p style={{ color: "var(--navy)", fontWeight: 800, fontSize: 22, margin: "0 0 8px" }}>{preview.price}</p>
              {preview.place && <p style={{ color: "var(--text-muted)", fontSize: 14 }}>📍 {preview.place}</p>}
              {preview.description && <p style={{ whiteSpace: "pre-line", lineHeight: 1.6 }}>{preview.description}</p>}
              <p style={{ color: "var(--text-muted)", fontSize: 13 }}>Loading photos and contact…</p>
            </div>
          ) : (
            <p>Loading…</p>
          ))}
        {error && (error.includes("doesn't exist") ? <ExpiredAd /> : <div className="empty-state">{error}</div>)}

        {listing && (
          <div
            style={{
              // Black frame with a gold line outside and a thin gold line inside (MYKSA Connect colours)
              border: "2px solid #0b0b0b",
              boxShadow: "0 0 0 1.5px #d4a017, inset 0 0 0 1px #d4a017, 0 12px 30px rgba(0,0,0,0.10)",
              borderRadius: 16,
              padding: "clamp(12px, 3vw, 22px)",
              background: "#fff",
              margin: "6px 3px 0",
            }}
          >
            {listing.imageUrls?.length > 0 ? (
              <div>
                <div
                  role="button"
                  tabIndex={0}
                  aria-label="View larger photo"
                  onClick={() => setBigOpen(true)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") setBigOpen(true);
                  }}
                  style={{ position: "relative", width: "100%", height: 420, background: "#0C1730", borderRadius: 14, overflow: "hidden", cursor: "zoom-in" }}
                >
                  {/* Auto-fit: the same photo, blurred, fills the whole box behind it — so a tall
                      poster or a wide photo never leaves grey bars, and nothing is cropped. */}
                  <Image
                    src={listing.imageUrls[activeImage]}
                    alt=""
                    aria-hidden
                    fill
                    sizes="(max-width: 760px) 100vw, 760px"
                    style={{ objectFit: "cover", filter: "blur(22px) brightness(0.75)", transform: "scale(1.15)" }}
                  />
                  <Image src={listing.imageUrls[activeImage]} alt={listing.title} fill sizes="(max-width: 760px) 100vw, 760px" style={{ objectFit: "contain" }} priority />
                  <span
                    style={{
                      position: "absolute",
                      right: 10,
                      bottom: 10,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "6px 10px",
                      borderRadius: 8,
                      background: "rgba(12,23,48,0.72)",
                      color: "#fff",
                      fontSize: 12,
                      fontWeight: 600,
                      pointerEvents: "none",
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
                      <circle cx="11" cy="11" r="7" />
                      <path d="M21 21l-4.3-4.3M11 8v6M8 11h6" />
                    </svg>
                    Zoom
                  </span>
                </div>

                {/* Enlarged complete photo (popup) */}
                {bigOpen &&
                  createPortal(
                    <div
                      role="dialog"
                      aria-modal="true"
                      aria-label="Larger photo"
                      onClick={() => setBigOpen(false)}
                      style={{
                        position: "fixed",
                        inset: 0,
                        zIndex: 2147483000,
                        background: "rgba(5,10,20,0.78)",
                        display: "grid",
                        placeItems: "center",
                        padding: 16,
                        cursor: "zoom-out",
                      }}
                    >
                      <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          position: "relative",
                          background: "#fff",
                          borderRadius: 14,
                          padding: 8,
                          boxShadow: "0 24px 70px rgba(0,0,0,0.45)",
                          maxWidth: "min(1100px, 94vw)",
                          cursor: "default",
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={listing.imageUrls[activeImage]}
                          alt={listing.title}
                          style={{
                            display: "block",
                            width: "auto",
                            height: "auto",
                            maxWidth: "min(1084px, calc(94vw - 16px))",
                            maxHeight: "84vh",
                            minWidth: "min(720px, calc(94vw - 16px))",
                            objectFit: "contain",
                            borderRadius: 8,
                            background: "#0C1730",
                          }}
                        />
                        <button
                          type="button"
                          aria-label="Close"
                          onClick={() => setBigOpen(false)}
                          style={{
                            position: "absolute",
                            top: -14,
                            right: -14,
                            width: 36,
                            height: 36,
                            borderRadius: "50%",
                            border: "none",
                            background: "#fff",
                            color: "#0C1730",
                            fontSize: 18,
                            fontWeight: 800,
                            cursor: "pointer",
                            boxShadow: "0 4px 14px rgba(0,0,0,0.3)",
                          }}
                        >
                          ✕
                        </button>
                        {listing.imageUrls.length > 1 && (
                          <>
                            {[
                              { label: "Previous photo", side: "left" as const, step: -1, char: "‹" },
                              { label: "Next photo", side: "right" as const, step: 1, char: "›" },
                            ].map((b) => (
                              <button
                                key={b.side}
                                type="button"
                                aria-label={b.label}
                                onClick={() => {
                                  const n = listing.imageUrls.length;
                                  setActiveImage((i) => (i + b.step + n) % n);
                                }}
                                style={{
                                  position: "absolute",
                                  top: "50%",
                                  [b.side]: 16,
                                  transform: "translateY(-50%)",
                                  width: 42,
                                  height: 42,
                                  borderRadius: "50%",
                                  border: "none",
                                  background: "rgba(255,255,255,0.92)",
                                  color: "#0C1730",
                                  fontSize: 24,
                                  fontWeight: 800,
                                  cursor: "pointer",
                                  boxShadow: "0 4px 14px rgba(0,0,0,0.3)",
                                }}
                              >
                                {b.char}
                              </button>
                            ))}
                            <div
                              style={{
                                position: "absolute",
                                left: "50%",
                                bottom: 16,
                                transform: "translateX(-50%)",
                                padding: "4px 10px",
                                borderRadius: 999,
                                background: "rgba(12,23,48,0.72)",
                                color: "#fff",
                                fontSize: 12,
                                fontWeight: 700,
                              }}
                            >
                              {activeImage + 1} / {listing.imageUrls.length}
                            </div>
                          </>
                        )}
                      </div>
                    </div>,
                    document.body
                  )}
                {listing.imageUrls.length > 1 && (
                  <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                    {listing.imageUrls.map((url, i) => (
                      <div key={i} onClick={() => setActiveImage(i)} style={{ position: "relative", width: 64, height: 64, borderRadius: 8, overflow: "hidden", cursor: "pointer", border: activeImage === i ? "2px solid var(--gold)" : "1px solid var(--border)" }}>
                        <Image src={url} alt="" fill sizes="64px" style={{ objectFit: "cover" }} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div style={{ width: "100%", height: 300, background: "#e5e7eb", borderRadius: 14 }} />
            )}

            <div
              style={{
                marginTop: 20,
                // Faint MYKSA Connect logo behind the ad details (text stays fully readable)
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,0.93), rgba(255,255,255,0.93)), url(/ksa-logo.png)",
                backgroundRepeat: "no-repeat",
                backgroundPosition: "center 120px",
                backgroundSize: "100% 100%, min(70%, 360px)",
              }}
            >
              <span className="pill">{listing.category} · {listing.subCategory}</span>
              {listing.createdAt && <span style={{ marginLeft: 10, fontSize: 12, color: "var(--text-muted)" }}>Posted {timeAgo(listing.createdAt)}</span>}
              {/* View count: admins only for now */}
              {isAdmin(user) && !!listing.views && <span style={{ marginLeft: 10, fontSize: 12, color: "var(--text-muted)" }}>👁️ {listing.views} {listing.views === 1 ? "view" : "views"}</span>}
              {listing.titleEn ? (
                <>
                  {/* Arabic ad: English title first, the Arabic original under it */}
                  <h1 style={{ fontSize: 24, margin: "12px 0 2px" }}>{listing.titleEn}</h1>
                  <p dir="rtl" lang="ar" style={{ fontSize: 17, fontWeight: 700, color: "var(--text-muted)", margin: "0 0 6px", textAlign: "left" }}>
                    {listing.title}
                  </p>
                </>
              ) : (
                <h1 style={{ fontSize: 24, margin: "12px 0 4px" }}>{listing.title}</h1>
              )}
              <p style={{ color: "var(--navy)", fontWeight: 800, fontSize: 22, margin: "0 0 8px" }}>{formattedPrice(listing)}</p>
              <p style={{ color: "var(--text-muted)", fontSize: 14 }}>📍 {[listing.city, listing.location].filter(Boolean).join(" · ")}</p>

              {/* Job seeker facts as badges */}
              {seekerBadges(listing.seekerInfo).length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, margin: "8px 0 4px" }}>
                  {seekerBadges(listing.seekerInfo).map((b) => (
                    <span key={b} style={{ padding: "5px 11px", borderRadius: 999, background: "#E0F2FE", border: "1px solid #7DD3FC", color: "#0369A1", fontSize: 13, fontWeight: 700 }}>
                      {b}
                    </span>
                  ))}
                </div>
              )}

              {/* Category-specific safety line, near the top where everyone sees it */}
              {(() => {
                const tip = safetyTipFor(listing.category, listing.subCategory);
                const style = {
                  display: "block", margin: "10px 0 6px", padding: "8px 12px", borderRadius: 10,
                  background: "#FEF2F2", border: "1px solid #FCA5A5", color: "#DC2626",
                  fontWeight: 800, fontSize: 14, lineHeight: 1.45, textAlign: "center",
                } as const;
                return tip.href ? (
                  <a href={tip.href} style={{ ...style, textDecoration: "underline" }}>⚠️ {tip.text}</a>
                ) : (
                  <p role="note" style={{ ...style }}>⚠️ {tip.text}</p>
                );
              })()}

              {/* Share this ad */}
              {(() => {
                const url = `https://www.myksaconnect.com/ksa-connect/${listing.id}`;
                const text = [listing.title, formattedPrice(listing), listing.city].filter(Boolean).join(" · ");
                const btn = {
                  display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 999,
                  border: "1px solid #d4a017", background: "#fff", color: "#0c1730", fontWeight: 700, fontSize: 13,
                  cursor: "pointer", textDecoration: "none",
                } as const;
                const onShare = async () => {
                  track("share_ad", { method: "share_button", listing_id: id, category: listing.category, city: listing.city });
                  if (typeof navigator !== "undefined" && navigator.share) {
                    try {
                      await navigator.share({ title: listing.title, text, url });
                      return;
                    } catch {
                      /* user cancelled — fall back to the menu */
                    }
                  }
                  setShareOpen((v) => !v);
                };
                const copy = async () => {
                  try {
                    await navigator.clipboard.writeText(url);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1800);
                  } catch {}
                };
                return (
                  <div style={{ margin: "4px 0 6px" }}>
                    <button type="button" onClick={onShare} style={{ ...btn, background: "#0c1730", color: "#fff", border: "1px solid #0c1730" }}>
                      📤 Share this ad
                    </button>
                    {shareOpen && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
                        <a href={`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`} target="_blank" rel="noopener noreferrer" style={btn} onClick={() => track("share_ad", { method: "whatsapp", listing_id: id })}>
                          💬 WhatsApp
                        </a>
                        <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" style={btn} onClick={() => track("share_ad", { method: "facebook", listing_id: id })}>
                          📘 Facebook
                        </a>
                        <a href={`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" style={btn}>
                          ✖️ X
                        </a>
                        <a href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" style={btn}>
                          ✈️ Telegram
                        </a>
                        <button type="button" onClick={copy} style={btn}>
                          {copied ? "✅ Copied" : "🔗 Copy link"}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}

              {listing.description && (
                <>
                  <hr style={{ margin: "20px 0", border: "none", borderTop: "1px solid var(--border)" }} />
                  <h3 style={{ fontSize: 16 }}>Description</h3>
                  {listing.descriptionEn ? (
                    <>
                      {/* English (auto-translated) first, then the Arabic original */}
                      <p style={{ margin: "6px 0 4px", fontSize: 12, fontWeight: 800, color: "#0369A1", letterSpacing: 0.3 }}>
                        🌐 ENGLISH <span style={{ fontWeight: 600, color: "var(--text-muted)" }}>(auto-translated)</span>
                      </p>
                      <p style={{ color: "var(--text-muted)", lineHeight: 1.6, whiteSpace: "pre-wrap", overflowWrap: "anywhere", margin: "0 0 14px" }}>
                        <Linkified text={listing.descriptionEn} />
                      </p>
                      <div style={{ borderTop: "1px dashed var(--border)", paddingTop: 10 }}>
                        <p dir="rtl" lang="ar" style={{ margin: "0 0 4px", fontSize: 12, fontWeight: 800, color: "#005744" }}>
                          العربية (الأصل) · Arabic (original)
                        </p>
                        <p dir="rtl" lang="ar" style={{ color: "var(--text-muted)", lineHeight: 1.8, whiteSpace: "pre-wrap", overflowWrap: "anywhere", margin: 0 }}>
                          <Linkified text={listing.description} />
                        </p>
                      </div>
                    </>
                  ) : (
                    <p style={{ color: "var(--text-muted)", lineHeight: 1.6, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                      <Linkified text={listing.description} />
                    </p>
                  )}
                </>
              )}

              <hr style={{ margin: "20px 0", border: "none", borderTop: "1px solid var(--border)" }} />
              <h3 style={{ fontSize: 16 }}>Seller Information</h3>
              {(() => {
                const isAdminListing = !!listing.userEmail && ADMIN_EMAILS.includes(listing.userEmail.toLowerCase());
                // Owner opted in (via the "Show my email to buyers" checkbox on the
                // post form) and this isn't an admin listing, which never shows
                // contact details beyond the phone number.
                const showEmail = !isAdminListing && !!(listing as any).showEmail && !!listing.userEmail;
                // Email typed in the post form (newer ads) — shown for every ad, admin-posted too
                const contactEmail = String((listing as any).contactEmail ?? "").trim();
                const emailToShow = contactEmail || (showEmail ? listing.userEmail ?? "" : "");
                const emailLine = emailToShow ? (
                  <p style={{ margin: "2px 0 0", fontSize: 13 }}>
                    ✉️ <a href={`mailto:${emailToShow}`} style={{ color: "#005744", fontWeight: 700 }}>{emailToShow}</a>
                  </p>
                ) : null;
                // Optional business name set by the admin in Firestore (e.g. "PATEL INTERNATIONAL TOURISM")
                const sellerName = String((listing as any).sellerName ?? "").trim();

                if (sellerName) {
                  return (
                    <div style={{ marginTop: 10 }}>
                      <p style={{ margin: 0, fontWeight: 800 }}>🏢 {sellerName}</p>
                      <p style={{ margin: "2px 0 0", color: "var(--text-muted)", fontSize: 14 }} dir="ltr">
                        {phoneDisplay(listing.phone)}
                      </p>
                      {emailLine}
                    </div>
                  );
                }

                if (isAdminListing) {
                  // Admin-posted listings show only the phone number — no name,
                  // no "KSA-Connect Team" label, no avatar.
                  return (
                    <div style={{ marginTop: 10 }}>
                      <p style={{ margin: 0, fontWeight: 700 }} dir="ltr">{phoneDisplay(listing.phone)}</p>
                      {emailLine}
                    </div>
                  );
                }

                return (
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 10 }}>
                    {listing.userPhoto ? (
                      <div style={{ position: "relative", width: 44, height: 44, borderRadius: "50%", overflow: "hidden" }}>
                        <Image src={listing.userPhoto} alt="" fill sizes="44px" style={{ objectFit: "cover" }} />
                      </div>
                    ) : (
                      <div style={{ width: 44, height: 44, borderRadius: "50%", background: "var(--navy)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>
                        {listing.userName?.[0]?.toUpperCase() ?? "U"}
                      </div>
                    )}
                    <div>
                      <p style={{ margin: 0, fontWeight: 700 }}>{listing.userName}</p>
                      <p style={{ margin: 0, color: "var(--text-muted)", fontSize: 13 }} dir="ltr">{phoneDisplay(listing.phone)}</p>
                      {emailLine}
                    </div>
                  </div>
                );
              })()}

              <div style={{ display: "flex", gap: 10, marginTop: 24, flexWrap: "wrap" }}>
                <a
                  href={`tel:+${phoneDigits(listing.phone)}`}
                  onClick={() => track("contact_call", { listing_id: id, category: listing.category, city: listing.city })}
                  style={{
                    flex: "1 1 140px", textAlign: "center", padding: "12px 18px", borderRadius: 12,
                    border: "2px solid #005744", color: "#005744", background: "#fff",
                    fontWeight: 800, fontSize: 15, textDecoration: "none",
                  }}
                >
                  📞 Call
                </a>
                <a
                  href={`https://wa.me/${phoneDigits(listing.phone)}`}
                  onClick={() => track("contact_whatsapp", { listing_id: id, category: listing.category, city: listing.city })}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    flex: "1 1 140px", textAlign: "center", padding: "12px 18px", borderRadius: 12,
                    background: "#25D366", color: "#fff", border: "2px solid #25D366",
                    fontWeight: 800, fontSize: 15, textDecoration: "none",
                  }}
                >
                  💬 WhatsApp
                </a>
              </div>
              {/* Where this ad is live (website, app, Facebook, Instagram, Telegram) */}
              {(() => {
                const fbPostId: string | undefined = (listing as any).fbPostId;
                const igUrl: string | undefined = (listing as any).igPermalink;
                // Set by the channelPostNewAd Cloud Function once the ad is in t.me/myksaconnect
                const tgMessageId: number | undefined = (listing as any).tgMessageId;
                const fbUrl = fbPostId
                  ? fbPostId.includes("_")
                    ? `https://www.facebook.com/${fbPostId.split("_")[0]}/posts/${fbPostId.split("_")[1]}`
                    : `https://www.facebook.com/${fbPostId}`
                  : undefined;
                const isOwner = !!user && user.uid === listing.userId;
                const places = [
                  { icon: "web" as const, name: "MYKSA Connect website", href: undefined as string | undefined, done: true },
                  { icon: "app" as const, name: "MYKSA-Connect app", href: "https://play.google.com/store/apps/details?id=com.riyadhconnect.riyadh_connect", done: true },
                  { icon: "facebook" as const, name: "Facebook", href: fbUrl, done: !!fbUrl },
                  { icon: "instagram" as const, name: "Instagram", href: igUrl ?? (fbUrl ? "https://www.instagram.com/myksaconnect" : undefined), done: !!igUrl || !!fbUrl },
                  // Telegram channel: live with a link to the exact post; older ads (posted before the
                  // channel existed) show a follow card instead.
                  tgMessageId
                    ? { icon: "telegram" as const, name: "Telegram", href: `https://t.me/myksaconnect/${tgMessageId}` as string | undefined, done: true }
                    : { icon: "telegram" as const, name: "Telegram", href: "https://t.me/myksaconnect" as string | undefined, done: false, follow: true },
                  // Our channels — follow cards (ads are not auto-posted here, so they don't count as "live")
                  { icon: "youtube" as const, name: "YouTube", href: "https://www.youtube.com/@MYKSACONNECT" as string | undefined, done: false, follow: true },
                  { icon: "tiktok" as const, name: "TikTok", href: "https://www.tiktok.com/@moa70391" as string | undefined, done: false, follow: true },
                ];
                const liveCount = places.filter((p) => p.done).length;
                const shareText = encodeURIComponent(`${listing.title}\nhttps://www.myksaconnect.com/ksa-connect/${listing.id}`);

                return (
                  <div
                    style={{
                      marginTop: 24, padding: "16px", borderRadius: 14,
                      background: "linear-gradient(135deg, #f1f7f4, #fffaf0)",
                      border: "1.5px solid #cfe3da",
                    }}
                  >
                    <p style={{ margin: "0 0 10px", fontWeight: 800, fontSize: 16, color: "#0b3d2e" }}>
                      {isOwner ? `🎉 Your ad is live in ${liveCount} places!` : `📢 This ad is live in ${liveCount} places`}
                    </p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 8 }}>
                      {places
                        .map((p) => {
                          const inner = (
                            <>
                              <BrandIcon name={p.icon} />
                              <span style={{ flex: 1, minWidth: 0 }}>
                                <strong style={{ display: "block", fontSize: 13.5, color: "#0c1730" }}>{p.name}</strong>
                                <small style={{ fontSize: 12, color: "follow" in p ? "#1d4ed8" : p.done ? "#15803d" : "#b45309" }}>
                                  {"follow" in p ? "Follow us →" : p.done ? (p.href ? "✓ Live · View →" : "✓ Live") : "⏳ Posting…"}
                                </small>
                              </span>
                            </>
                          );
                          const box = {
                            display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
                            borderRadius: 10, background: "#fff", border: "1px solid #e2ece7", textDecoration: "none",
                          } as const;
                          return p.href ? (
                            <a key={p.name} href={p.href} target="_blank" rel="noopener noreferrer" style={box}>{inner}</a>
                          ) : (
                            <div key={p.name} style={box}>{inner}</div>
                          );
                        })}
                    </div>
                    {(
                      <a
                        href={`https://wa.me/?text=${shareText}`}
                        onClick={() => track("share_ad", { method: "whatsapp_box", listing_id: id, is_owner: isOwner })}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: "block", marginTop: 12, textAlign: "center", padding: "10px 14px", borderRadius: 10,
                          background: "#0c1730", color: "#fff", fontWeight: 800, fontSize: 14, textDecoration: "none",
                        }}
                      >
                        📤 {isOwner ? "Share your ad on WhatsApp" : "Share this ad on WhatsApp"}
                      </a>
                    )}
                  </div>
                );
              })()}

              {/* Safety notice — shown at the end of every listing (same as the app) */}
              <div
                role="note"
                style={{
                  marginTop: 24,
                  padding: "14px 16px",
                  borderRadius: 12,
                  background: "#FEF2F2",
                  border: "1.5px solid #DC2626",
                  color: "#DC2626",
                }}
              >
                <p style={{ margin: "0 0 6px", fontWeight: 900, fontSize: 16 }}>⚠️ Be Aware</p>
                <p style={{ margin: 0, fontWeight: 700, fontSize: 14, lineHeight: 1.5 }}>
                  MYKSA CONNECT provides free listings and is not responsible for fraud or disputes.
                  Please verify all details before paying or finalizing any deal.
                </p>
                {listing.category === "Housing" && (
                  <a
                    href="/ksa-connect/rental-scam-warning"
                    style={{ display: "inline-block", marginTop: 10, fontWeight: 800, fontSize: 13.5, color: "#991b1b", textDecoration: "underline" }}
                  >
                    🏠 Renting? Read our warning about fake apartment rental scams →
                  </a>
                )}
              </div>

              <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 16 }}>
                For in-app chat and more features,{" "}
                <a href="https://play.google.com/store/apps/details?id=com.riyadhconnect.riyadh_connect" target="_blank" style={{ textDecoration: "underline" }}>get the MYKSA-Connect app</a>.
              </p>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

/** Turns web addresses in an ad's description into clickable links. */
function Linkified({ text }: { text: string }) {
  const parts = text.split(/((?:https?:\/\/|www\.)[^\s<>"]+)/gi);
  return (
    <>
      {parts.map((part, i) => {
        if (i % 2 === 0) return part;
        // keep trailing punctuation (e.g. "…/menu." or "…/menu)") outside the link
        const m = part.match(/^(.*?)([.,!?;:)\]]*)$/);
        const url = m ? m[1] : part;
        const tail = m ? m[2] : "";
        const href = url.startsWith("http") ? url : `https://${url}`;
        const internal = /^https?:\/\/(www\.)?myksaconnect\.com/i.test(href);
        return (
          <span key={i}>
            <a
              href={href}
              target={internal ? undefined : "_blank"}
              // Links typed by users: nofollow + ugc so Google gives them no SEO value (stops backlink spam)
              rel={internal ? undefined : "nofollow ugc noopener noreferrer"}
              style={{ color: "#005744", fontWeight: 700, textDecoration: "underline", wordBreak: "break-all" }}
            >
              {url}
            </a>
            {tail}
          </span>
        );
      })}
    </>
  );
}
