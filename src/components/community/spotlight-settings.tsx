"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api-client";
import "./community-feed.css";

type Settings = { success: true; enabled: boolean; displayName: string };
export function SpotlightSettings() {
  const [saved, setSaved] = useState<Settings | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const c = new AbortController();
    apiRequest<Settings>("/api/profile/spotlight", { signal: c.signal }).then(data => {
      if (c.signal.aborted) return;
      if (data.success !== true || typeof data.enabled !== "boolean" || typeof data.displayName !== "string") throw new Error("Invalid setting.");
      setSaved(data); setDisplayName(data.displayName); setConsent(data.enabled); setError("");
    }).catch(e => { if (!c.signal.aborted) setError(e instanceof Error ? e.message : "Unable to load settings."); });
    return () => c.abort();
  }, [revision]);

  async function save(enabled: boolean) {
    if (busy || !saved || (enabled && !consent)) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const data = await apiRequest<Settings>("/api/profile/spotlight", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ enabled, displayName: enabled ? displayName : "" }) });
      setSaved(data); setDisplayName(data.displayName); setConsent(data.enabled);
      setNotice(data.enabled ? "Spotlight enabled." : "Spotlight removed.");
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to save."); }
    finally { setBusy(false); }
  }

  return <section className="bb-panel bb-spotlight-settings" aria-labelledby="bb-spotlight-setting-title">
    <h2 id="bb-spotlight-setting-title">Donor spotlight</h2>
    <p>Optional: allow BloodBridge to show your chosen display name, blood group and district on the public homepage. Your email, photo and precise address are not included in this spotlight.</p>
    {!saved ? <><p role="status">{error || "Loading preferences..."}</p>{error && <button type="button" onClick={() => { setError(""); setRevision(n => n + 1); }}>Retry</button>}</> : <>
      <p className="bb-spotlight-state">Current status: <strong>{saved.enabled ? "Spotlight enabled" : "Not featured"}</strong></p>
      <label className="bb-field"><span>Public display name (can be a nickname)</span><input value={displayName} maxLength={32} disabled={busy} onChange={e => setDisplayName(e.target.value)} placeholder="Choose a name"/></label>
      <label className="bb-spotlight-consent"><input type="checkbox" checked={consent} disabled={busy} onChange={e => setConsent(e.target.checked)}/> I agree to display this name, blood group and district publicly.</label>
      <div className="bb-actions"><button className="bb-primary" type="button" disabled={busy || !consent || displayName.trim().length < 2} onClick={() => void save(true)}>{busy ? "Saving..." : saved.enabled ? "Update spotlight" : "Join spotlight"}</button>{saved.enabled && <button type="button" disabled={busy} onClick={() => void save(false)}>Remove spotlight</button>}</div>
      {error && <p className="bb-error" role="alert">{error}</p>}{notice && <p className="bb-success" role="status">{notice}</p>}
    </>}
  </section>;
}
