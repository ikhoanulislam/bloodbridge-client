"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import locations from "@/data/bangladesh-locations.json";
import "./live-impact.css";

type DistrictCount = { division: string; district: string; count: number };
type Impact = {
  success: true;
  activeDonors: number;
  pendingRequests: number;
  completedRequests: number;
  districts: DistrictCount[];
  updatedAt: string;
};

const regions = [
  { name: "Rangpur", x: 29, y: 13 },
  { name: "Rajshahi", x: 23, y: 36 },
  { name: "Mymensingh", x: 54, y: 27 },
  { name: "Sylhet", x: 81, y: 33 },
  { name: "Dhaka", x: 51, y: 48 },
  { name: "Khulna", x: 25, y: 65 },
  { name: "Barishal", x: 50, y: 73 },
  { name: "Chattogram", x: 77, y: 67 },
];
const divisions = locations.data;
const numberFormat = new Intl.NumberFormat("en-BD");
const isCount = (n: unknown): n is number => typeof n === "number" && Number.isSafeInteger(n) && n >= 0;

function parseImpact(raw: unknown): Impact {
  const r = raw as Partial<Impact> | null;
  if (!r || r.success !== true || !isCount(r.activeDonors) ||
      !isCount(r.pendingRequests) || !isCount(r.completedRequests) ||
      !Array.isArray(r.districts) || typeof r.updatedAt !== "string" ||
      !Number.isFinite(Date.parse(r.updatedAt)) ||
      !r.districts.every(d => d && typeof d.division === "string" &&
        typeof d.district === "string" && isCount(d.count))) {
    throw new Error("Invalid impact data.");
  }
  return r as Impact;
}

function AnimatedCount({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function tick(now: number) {
      const progress = reduce ? 1 : Math.min(1, Math.max(0, (now - start) / 700));
      setDisplay(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <span aria-label={numberFormat.format(value)}>{numberFormat.format(display)}</span>;
}

export function LiveImpact() {
  const [data, setData] = useState<Impact | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  const [division, setDivision] = useState("Dhaka");
  const [district, setDistrict] = useState("");
  useEffect(() => {
    let alive = true;
    let current: AbortController | undefined;
    async function refresh() {
      if (current) return;
      const controller = new AbortController();
      current = controller;
      const timeout = window.setTimeout(() => controller.abort(), 15000);
      setLoading(true);
      try {
        const response = await fetch("/api/public/impact", { signal: controller.signal, cache: "no-store" });
        if (!response.ok) throw new Error("Impact service unavailable.");
        const result = parseImpact(await response.json());
        if (alive) { setData(result); setError(false); }
      } catch {
        if (alive) setError(true);
      } finally {
        window.clearTimeout(timeout);
        current = undefined;
        if (alive) setLoading(false);
      }
    }
    void refresh();
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, 60000);
    return () => { alive = false; current?.abort(); window.clearInterval(interval); };
  }, [revision]);

  const districtOptions = [...(divisions.find(d => d.name.en === division)?.district ?? [])]
    .sort((a, b) => a.name.en.localeCompare(b.name.en));
  const count = (region: string, place = "") => data?.districts.reduce((total, row) =>
    total + (row.division === region && (!place || row.district === place) ? row.count : 0), 0);
  const selectedCount = count(division, district);
  const metrics = [
    { label: "Active registered donors", value: data?.activeDonors, icon: "donor", color: "rose" },
    { label: "Open blood requests", value: data?.pendingRequests, icon: "request", color: "amber" },
    { label: "Completed requests", value: data?.completedRequests, icon: "done", color: "mint" },
  ];
  function choose(name: string) { setDivision(name); setDistrict(""); }

  return (
    <section className="bb-live-impact" id="community-impact" aria-labelledby="bb-impact-title">
      <div className="container">
        <div className="bb-impact-heading">
          <div><h2 id="bb-impact-title">Every connection <span>counts.</span></h2>
            <p>Explore the BloodBridge community across Bangladesh.</p></div>
          <div className="bb-impact-status">
            <span className={data && !error ? "bb-impact-online" : ""} role="status">
              {error ? (data ? "Showing last update" : "Statistics unavailable") : loading ? "Updating..." : "Live statistics"}
            </span>
            <button type="button" disabled={loading} onClick={() => setRevision(n => n + 1)}>Refresh</button>
          </div>
        </div>
        <div className="bb-impact-metrics">
          {metrics.map(item => <article className={"bb-impact-metric bb-impact-" + item.color} key={item.icon}>
            <span aria-hidden="true" className="bb-impact-symbol">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                {item.icon === "donor" ? <path d="M12 3C12 3 5 11 5 15a7 7 0 0 0 14 0C19 11 12 3 12 3Z"/> : item.icon === "request" ? <path d="M3 12h4l3-7 4 14 3-7h4"/> : <><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></>}
              </svg>
            </span>
            <strong>{item.value === undefined ? "-" : <AnimatedCount value={item.value}/>}</strong>
            <span>{item.label}</span>
          </article>)}
        </div>
        <div className="bb-impact-explorer">
          <div className="bb-impact-map">
            <div className="bb-map-water" aria-hidden="true"/>
            <div className="bb-map-illustration" aria-hidden="true"/>
            <span className="bb-map-label">Bangladesh</span>
            <div className="bb-map-region-grid" aria-label="Choose a division">
              {regions.map(region => <button type="button" key={region.name}
                style={{ left: region.x + "%", top: region.y + "%" }}
                aria-pressed={division === region.name}
                className={"bb-map-marker" + (division === region.name ? " bb-map-selected" : "")}
                onClick={() => choose(region.name)}>
                <span className="bb-map-pin">{count(region.name) ?? "-"}</span>
                <span className="bb-map-name">{region.name}</span>
              </button>)}
            </div>
            <small className="bb-map-note">Schematic map - not administrative boundaries</small>
          </div>
          <div className="bb-impact-details">
            <h3>Find your community</h3>
            <p>Select a division on the map or use the filters.</p>
            <label htmlFor="bb-impact-division">Division</label>
            <select id="bb-impact-division" value={division} onChange={e => choose(e.target.value)}>
              {regions.map(r => <option key={r.name}>{r.name}</option>)}
            </select>
            <label htmlFor="bb-impact-district">District</label>
            <select id="bb-impact-district" value={district} onChange={e => setDistrict(e.target.value)}>
              <option value="">All districts</option>
              {districtOptions.map(d => <option key={d.id}>{d.name.en}</option>)}
            </select>
            <div className="bb-impact-selected" aria-live="polite">
              <strong>{selectedCount === undefined ? "-" : numberFormat.format(selectedCount)}</strong>
              <div><b>Active registered donors</b><span>{district || division}{district ? ", " + division : ""}</span></div>
            </div>
            <Link className="button button-primary bb-impact-link" href="/search-donors">Open donor search <span aria-hidden="true">&rarr;</span></Link>
            <p className="bb-impact-disclaimer">Registration does not guarantee availability or eligibility. Records with unmatched locations are excluded from the map.</p>
          </div>
        </div>
        <p className="bb-impact-updated">
          {data ? "Updated " + new Date(data.updatedAt).toLocaleString("en-BD", { timeZone: "Asia/Dhaka", dateStyle: "medium", timeStyle: "short" }) + " (Bangladesh time)." : "Counts will appear when the service is connected."}
          {error && " Refresh to try again."}
        </p>
      </div>
    </section>
  );
}
