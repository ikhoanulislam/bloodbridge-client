"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import "./community-feed.css";

type RequestCard = { id: string; bloodGroup: string; district: string; division: string; donationDate: string; donationTime: string };
type DonorCard = { displayName: string; bloodGroup: string; district: string };
type Feed = { success: true; requests: RequestCard[]; donors: DonorCard[]; updatedAt: string };
const groupNames = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

function readFeed(raw: unknown): Feed {
  const r = raw as Partial<Feed> | null;
  if (!r || r.success !== true || !Array.isArray(r.requests) || !Array.isArray(r.donors) ||
      typeof r.updatedAt !== "string" || !Number.isFinite(Date.parse(r.updatedAt)) ||
      !r.requests.every(v => v && /^[a-f0-9]{24}$/i.test(v.id) && groupNames.includes(v.bloodGroup) &&
        typeof v.district === "string" && typeof v.division === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(v.donationDate) && /^\d{2}:\d{2}$/.test(v.donationTime)) ||
      !r.donors.every(v => v && typeof v.displayName === "string" && v.displayName.length <= 32 &&
        groupNames.includes(v.bloodGroup) && typeof v.district === "string")) {
    throw new Error("Invalid community feed.");
  }
  return r as Feed;
}

function schedule(r: RequestCard, now: number) {
  const date = new Date(r.donationDate + "T" + r.donationTime + ":00+06:00");
  if (!Number.isFinite(date.getTime())) return { label: "Confirm date", style: "past", date: "Date unavailable" };
  const delta = date.getTime() - now;
  return {
    label: delta < 0 ? "Confirm date" : delta <= 48 * 3600000 ? "Scheduled soon" : "Open request",
    style: delta < 0 ? "past" : delta <= 48 * 3600000 ? "soon" : "open",
    date: date.toLocaleString("en-GB", { timeZone: "Asia/Dhaka", dateStyle: "medium", timeStyle: "short", hour12: true })
  };
}

export function CommunityFeed() {
  const [feed, setFeed] = useState<Feed | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [revision, setRevision] = useState(0);
  const requestRail = useRef<HTMLDivElement>(null);
  const donorRail = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    let current: AbortController | undefined;
    async function refresh() {
      if (current) return;
      const c = new AbortController();
      current = c;
      const timer = window.setTimeout(() => c.abort(), 12000);
      try {
        const response = await fetch("/api/public/community", { cache: "no-store", signal: c.signal });
        if (!response.ok) throw new Error("Community feed unavailable.");
        const data = readFeed(await response.json());
        if (active) { setFeed(data); setState("ready"); }
      } catch {
        if (active) { setFeed(null); setState("error"); }
      } finally { window.clearTimeout(timer); current = undefined; }
    }
    void refresh();
    const timer = window.setInterval(() => { if (document.visibilityState === "visible") void refresh(); }, 60000);
    const visible = () => { if (document.visibilityState === "visible") void refresh(); };
    document.addEventListener("visibilitychange", visible);
    return () => {
      active = false; current?.abort(); window.clearInterval(timer);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [revision]);

  function move(rail: HTMLDivElement | null, direction: number) {
    if (!rail) return;
    const width = rail.firstElementChild?.getBoundingClientRect().width ?? 300;
    rail.scrollBy({ left: direction * (width + 16), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  return <section className="bb-community-feed" aria-labelledby="bb-feed-title">
    <div className="container">
      <div className="bb-feed-heading">
        <div><h2 id="bb-feed-title">Give someone <span>another chance.</span></h2>
          <p>Explore open blood requests and meet members who chose to share their donor profile.</p></div>
        <button className="bb-feed-refresh" type="button" disabled={state === "loading"} onClick={() => { setState("loading"); setFeed(null); setRevision(n => n + 1); }}>Refresh</button>
      </div>
      {state !== "ready" && <div className="bb-feed-feedback" role="status">{state === "loading" ? "Loading community updates..." : "Community updates are unavailable. Try refreshing."}</div>}
      <div className="bb-feed-subhead"><div><h3>Open blood requests</h3><p>Confirm the request and schedule before making arrangements.</p></div>
        <Link href="/donation-requests">All requests &rarr;</Link>
      </div>
      {feed && (feed.requests.length ? <>
        <div className="bb-feed-rail" ref={requestRail} aria-label="Open blood requests">
          {feed.requests.map(r => {
            const s = schedule(r, Date.parse(feed.updatedAt));
            return <article className="bb-feed-request" key={r.id}>
              <div className="bb-feed-card-top"><span className="bb-feed-group">{r.bloodGroup}</span><span className={"bb-feed-status bb-feed-" + s.style}>{s.label}</span></div>
              <h4>{r.bloodGroup} blood requested</h4><p className="bb-feed-location">{r.district}, {r.division}</p>
              <p className="bb-feed-date">{s.date} <small>(BD time)</small></p>
              <Link href={"/donation-requests/" + encodeURIComponent(r.id)} className="bb-feed-action">View request &rarr;</Link>
            </article>;
          })}
        </div>
        {feed.requests.length > 1 && <div className="bb-feed-controls"><button type="button" aria-label="Previous requests" onClick={() => move(requestRail.current,-1)}>&larr;</button><button type="button" aria-label="Next requests" onClick={() => move(requestRail.current,1)}>&rarr;</button></div>}
      </> : <div className="bb-feed-empty">No open blood requests right now. <Link href="/donation-requests">Browse requests &rarr;</Link></div>)}
      <div className="bb-feed-subhead bb-feed-donor-head"><div><h3>Donor spotlight</h3><p>Celebrating community members who opted in to appear here.</p></div>
        <Link href="/search-donors">Find donors &rarr;</Link>
      </div>
      {feed && (feed.donors.length ? <>
        <div className="bb-feed-rail" ref={donorRail} aria-label="Featured donors">
          {feed.donors.map((d, index) => <article className="bb-feed-donor" key={d.displayName + ":" + d.district + ":" + index}>
            <div className="bb-feed-card-top"><div className="bb-feed-avatar" aria-hidden="true">{Array.from(d.displayName)[0]?.toUpperCase() || "D"}</div><span className="bb-feed-group">{d.bloodGroup}</span></div>
            <h4>{d.displayName}</h4><p className="bb-feed-location">{d.district}</p><p className="bb-feed-donor-label">Registered community donor</p>
          </article>)}
        </div>
        {feed.donors.length > 1 && <div className="bb-feed-controls"><button type="button" aria-label="Previous featured donors" onClick={() => move(donorRail.current,-1)}>&larr;</button><button type="button" aria-label="Next featured donors" onClick={() => move(donorRail.current,1)}>&rarr;</button></div>}
      </> : <div className="bb-feed-empty bb-feed-invite">
        <div className="bb-feed-invite-heart" aria-hidden="true">&#9829;</div>
        <div><h4>Be the first to join the spotlight.</h4><p>Choose what to share in your donor profile. Featuring your profile is completely optional.</p><Link href="/dashboard/profile" className="button button-primary">Manage my spotlight</Link></div>
      </div>)}
      <p className="bb-feed-note">Registration does not confirm current availability or medical eligibility. Coordinate donations with the hospital or blood bank.</p>
    </div>
  </section>;
}
