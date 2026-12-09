"use client";

// Admin: Premium partners for the Telegram partner bot (t.me/MYKSAConnectPremiumBot).
// Firestore botPartners/{9-digit Saudi mobile} → { company, active, dailyLimit, telegramId?, createdAt }

import { useEffect, useState, type CSSProperties } from "react";
import { collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { db, signInWithGoogle } from "@/lib/firebase";
import { useAuth } from "@/lib/useAuth";
import { isAdmin } from "@/lib/admin";

type Partner = { phone: string; company: string; active: boolean; dailyLimit: number; telegramId?: number };

const BOT_LINK = "https://t.me/MYKSAConnectPremiumBot";

/** 05XXXXXXXX / +9665XXXXXXXX / 5XXXXXXXX → "5XXXXXXXX", else null */
function saudiMobile(raw: string): string | null {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00966")) d = d.slice(5);
  else if (d.startsWith("966")) d = d.slice(3);
  if (d.startsWith("0")) d = d.slice(1);
  return /^5\d{8}$/.test(d) ? d : null;
}

export default function PartnersAdmin() {
  const { user, loading } = useAuth();
  const [partners, setPartners] = useState<Partner[]>([]);
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [limit, setLimit] = useState("5");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const admin = !!user && isAdmin(user);

  useEffect(() => {
    if (!admin) return;
    return onSnapshot(
      collection(db, "botPartners"),
      (snap) =>
        setPartners(
          snap.docs
            .map((d) => {
              const x = d.data();
              return {
                phone: d.id,
                company: String(x.company ?? ""),
                active: x.active !== false,
                dailyLimit: Number(x.dailyLimit) > 0 ? Number(x.dailyLimit) : 5,
                telegramId: x.telegramId,
              };
            })
            .sort((a, b) => a.company.localeCompare(b.company)),
        ),
      (e) => setMsg(e.message),
    );
  }, [admin]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const p = saudiMobile(phone);
    if (!p) return setMsg("Enter a Saudi mobile number, e.g. 05XXXXXXXX.");
    if (company.trim().length < 2) return setMsg("Enter the company / partner name.");
    const n = Math.max(1, Math.min(50, Math.round(Number(limit) || 5)));
    setBusy(true);
    try {
      await setDoc(
        doc(db, "botPartners", p),
        { company: company.trim().slice(0, 60), active: true, dailyLimit: n, createdAt: serverTimestamp(), addedBy: user?.email ?? "" },
        { merge: true },
      );
      setPhone("");
      setCompany("");
      setLimit("5");
      setMsg(`✅ Added. Send them the bot link: ${BOT_LINK}`);
    } catch (err: any) {
      setMsg(err?.message ?? "Couldn't add the partner.");
    } finally {
      setBusy(false);
    }
  }

  const wrap: CSSProperties = { maxWidth: 900, margin: "0 auto", padding: "28px 16px 70px", color: "#0c1730" };
  if (loading) return <main style={wrap}>Loading…</main>;
  if (!user)
    return (
      <main style={{ ...wrap, textAlign: "center", paddingTop: 80 }}>
        <h1>Partners</h1>
        <button onClick={() => signInWithGoogle()} style={btn("#005744")}>Sign in with Google</button>
      </main>
    );
  if (!admin) return <main style={{ ...wrap, textAlign: "center", paddingTop: 80 }}>⛔ Admins only</main>;

  return (
    <main style={wrap}>
      <a href="/ksa-connect/admin" style={{ fontWeight: 700, fontSize: 14, color: "#005744" }}>← Admin Dashboard</a>
      <h1 style={{ margin: "12px 0 4px" }}>🤝 Premium Partners</h1>
      <p style={{ margin: "0 0 20px", color: "#5d6a68", fontSize: 14 }}>
        Partners post ads through <a href={BOT_LINK} target="_blank" rel="noopener noreferrer" style={{ color: "#005744", fontWeight: 700 }}>@MYKSAConnectPremiumBot</a>.
        They share their number in the bot; only numbers in this list can post. Ads go live at once under the company name.
      </p>

      <form onSubmit={add} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10, alignItems: "end", padding: 16, borderRadius: 16, background: "#fff", border: "1px solid #e3ebe8", marginBottom: 12 }}>
        <label style={lbl}>Mobile (WhatsApp)<input style={inp} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="05XXXXXXXX" inputMode="tel" /></label>
        <label style={lbl}>Company / name<input style={inp} value={company} onChange={(e) => setCompany(e.target.value)} placeholder="e.g. Al Owa Contracting Est." maxLength={60} /></label>
        <label style={lbl}>Ads / day<input style={inp} value={limit} onChange={(e) => setLimit(e.target.value.replace(/\D/g, ""))} inputMode="numeric" /></label>
        <button type="submit" disabled={busy} style={btn("#005744")}>{busy ? "Adding…" : "+ Add partner"}</button>
      </form>
      {msg && <p style={{ margin: "0 0 16px", fontSize: 13.5, fontWeight: 600, color: msg.startsWith("✅") ? "#15803d" : "#b91c1c" }}>{msg}</p>}

      <div style={{ display: "grid", gap: 10 }}>
        {partners.length === 0 && <p style={{ color: "#5d6a68" }}>No partners yet.</p>}
        {partners.map((p) => (
          <div key={p.phone} style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", justifyContent: "space-between", padding: "14px 16px", borderRadius: 14, background: p.active ? "#fff" : "#f6f6f6", border: "1px solid #e3ebe8" }}>
            <div style={{ minWidth: 0 }}>
              <strong style={{ fontSize: 15.5 }}>{p.company || "—"}</strong>{" "}
              {!p.active && <span style={{ fontSize: 12, fontWeight: 800, color: "#b91c1c" }}>(paused)</span>}
              <div style={{ fontSize: 13, color: "#5d6a68" }} dir="ltr">
                0{p.phone} · {p.telegramId ? "✅ linked in Telegram" : "⏳ not linked yet"}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <label style={{ fontSize: 13, fontWeight: 700 }}>
                Ads/day{" "}
                <select
                  value={p.dailyLimit}
                  onChange={(e) => updateDoc(doc(db, "botPartners", p.phone), { dailyLimit: Number(e.target.value) }).catch((er) => setMsg(er.message))}
                  style={{ ...inp, width: 70, padding: "6px 8px", marginTop: 0 }}
                >
                  {[1, 2, 3, 5, 8, 10, 15, 20].map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <button
                onClick={() => updateDoc(doc(db, "botPartners", p.phone), { active: !p.active }).catch((er) => setMsg(er.message))}
                style={btn(p.active ? "#b45309" : "#15803d")}
              >
                {p.active ? "⏸ Pause" : "▶ Activate"}
              </button>
              <button
                onClick={() => {
                  if (window.confirm(`Remove ${p.company} as a partner? Their live ads stay online.`))
                    deleteDoc(doc(db, "botPartners", p.phone)).catch((er) => setMsg(er.message));
                }}
                style={btn("#b91c1c")}
              >
                🗑 Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

const lbl: CSSProperties = { display: "grid", gap: 4, fontSize: 12.5, fontWeight: 700, color: "#0c1730" };
const inp: CSSProperties = { padding: "10px 12px", borderRadius: 10, border: "1px solid #d9e2de", fontSize: 15, fontFamily: "inherit", width: "100%", boxSizing: "border-box" };
function btn(bg: string): CSSProperties {
  return { padding: "10px 16px", borderRadius: 10, border: 0, background: bg, color: "#fff", fontWeight: 800, cursor: "pointer", whiteSpace: "nowrap" };
}
