"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { apiRequest } from "@/lib/api-client";
import { AnimatedMetric } from "@/app/motion-experience";

type Role = "donor" | "volunteer" | "admin";
type Status = "pending" | "inprogress" | "done" | "canceled";
type Person = { name: string; role: Role; bloodGroup: string; district: string };
type Stats = Record<Status, number> & { total: number; donorCount?: number; fundingTotal?: number; trends?: {_id:string;count:number}[] };
type Glyph = "requests" | "clock" | "progress" | "check" | "cancel" | "heart" | "funding" | "users" | "mail" | "profile" | "plus" | "arrow" | "refresh" | "drop";
const statuses: {id: Status; label: string; color: string; icon: Glyph}[] = [
  { id: "pending", label: "Pending", color: "#d49a28", icon: "clock" },
  { id: "inprogress", label: "In progress", color: "#5b84d7", icon: "progress" },
  { id: "done", label: "Completed", color: "#169779", icon: "check" },
  { id: "canceled", label: "Canceled", color: "#db7486", icon: "cancel" },
];
const isCount = (n: unknown): n is number => typeof n === "number" && Number.isSafeInteger(n) && n >= 0;
const fmt = new Intl.NumberFormat("en-BD");
const money = new Intl.NumberFormat("en-US", {style:"currency",currency:"USD"});

function validStats(value: unknown): Stats {
  const s = value as Partial<Stats> | null;
  if (!s || !isCount(s.total) || !statuses.every(v => isCount(s[v.id])) ||
      (s.donorCount !== undefined && !isCount(s.donorCount)) ||
      (s.fundingTotal !== undefined && !isCount(s.fundingTotal))) throw new Error("Invalid dashboard statistics.");
  return s as Stats;
}
function chartParts(stats: Stats) {
  const total = statuses.reduce((sum, s) => sum + stats[s.id], 0);
  let start = 0;
  const parts = statuses.map(s => {
    const count = stats[s.id];
    const share = total ? count / total * 100 : 0;
    const end = Math.min(100, start + share);
    const segment = { ...s, count, share, start, end };
    start = end;
    return segment;
  });
  return { total, parts, completion: total ? Math.round(stats.done / total * 100) : 0 };
}

function Icon({name}: {name:Glyph}) {
  const paths: Record<Glyph, ReactNode> = {
    requests: <><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M9 9h6M9 13h6M9 17h4"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    progress: <><path d="M5 17 17 5M7 5h10v10"/></>,
    check: <><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></>,
    cancel: <><circle cx="12" cy="12" r="9"/><path d="m9 9 6 6m0-6-6 6"/></>,
    heart: <path d="M12 20s-8-4.7-8-11a4.5 4.5 0 0 1 8-2.7A4.5 4.5 0 0 1 20 9c0 6.3-8 11-8 11Z"/>,
    funding: <><circle cx="12" cy="12" r="9"/><path d="M12 6v12m3-9h-5a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4h-5"/></>,
    users: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m3 9v-2a5 5 0 0 0-3-4"/></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>,
    profile: <><circle cx="12" cy="8" r="3"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/></>,
    plus: <path d="M12 5v14M5 12h14"/>,
    arrow: <path d="M5 12h14m-6-6 6 6-6 6"/>,
    refresh: <><path d="M20 8a8 8 0 1 0 0 8M20 3v5h-5"/></>,
    drop: <path d="M12 3s-7 8-7 12a7 7 0 0 0 14 0c0-4-7-12-7-12Z"/>,
  };
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
type Action = { label: string; description: string; href: string; icon: Glyph; tone: string };
const actions: Record<Role, Action[]> = {
  donor: [
    {label:"Create request",description:"Request blood for someone in need.",href:"/dashboard/create-donation-request",icon:"plus",tone:"rose"},
    {label:"My requests",description:"Track your existing requests.",href:"/dashboard/my-donation-requests",icon:"requests",tone:"blue"},
    {label:"Find donors",description:"Search by blood group and location.",href:"/search-donors",icon:"heart",tone:"mint"}
  ],
  volunteer: [
    {label:"All requests",description:"Review and coordinate requests.",href:"/dashboard/all-blood-donation-requests",icon:"requests",tone:"rose"},
    {label:"Find donors",description:"Browse registered community donors.",href:"/search-donors",icon:"heart",tone:"mint"},
    {label:"My profile",description:"Keep your information up to date.",href:"/dashboard/profile",icon:"profile",tone:"blue"}
  ],
  admin: [
    {label:"Manage requests",description:"Review all donation requests.",href:"/dashboard/all-blood-donation-requests",icon:"requests",tone:"rose"},
    {label:"Manage users",description:"Manage accounts and access.",href:"/dashboard/all-users",icon:"users",tone:"blue"},
    {label:"Contact inbox",description:"Read community messages.",href:"/dashboard/contact-messages",icon:"mail",tone:"mint"}
  ],
};
const roleNames: Record<Role,string> = { donor:"Donor", volunteer:"Volunteer", admin:"Admin" };

function ActivityChart({trends}:{trends:NonNullable<Stats["trends"]>}) {
  const [period,setPeriod]=useState<"Daily"|"Weekly"|"Monthly">("Daily");
  const today = new Date(new Date().toLocaleDateString("en-CA",{timeZone:"Asia/Dhaka"})+"T00:00:00Z");
  const data = Array.from({length:period==="Monthly"?12:period==="Weekly"?8:7},(_,i)=>{
    const n=(period==="Monthly"?11:period==="Weekly"?7:6)-i;
    const end=new Date(today), start=new Date(today);
    if(period==="Monthly"){start.setUTCDate(1);start.setUTCMonth(start.getUTCMonth()-n);end.setTime(start.getTime());end.setUTCMonth(end.getUTCMonth()+1);end.setUTCDate(0);}
    else {end.setUTCDate(end.getUTCDate()-n*(period==="Weekly"?7:1));start.setTime(end.getTime());if(period==="Weekly")start.setUTCDate(start.getUTCDate()-6);}
    const a=start.toISOString().slice(0,10),b=end.toISOString().slice(0,10);
    return {label:period==="Monthly"?a.slice(0,7):a.slice(5),requests:trends.filter(t=>t._id>=a&&t._id<=b).reduce((sum,t)=>sum+t.count,0)};
  });
  return <section className="bb-panel bb-p7-chart-panel"><h2>Request activity</h2><p>Requests created, Bangladesh time</p><label>Period <select value={period} onChange={e=>setPeriod(e.target.value as typeof period)}>{["Daily","Weekly","Monthly"].map(p=><option key={p}>{p}</option>)}</select></label><div style={{width:"100%",height:260,minWidth:0}}><ResponsiveContainer width="100%" height="100%"><BarChart data={data}><XAxis dataKey="label" tick={{fontSize:10}}/><YAxis allowDecimals={false}/><Tooltip contentStyle={{color:"#111",background:"#fff"}}/><Bar dataKey="requests" fill="#dc2626" radius={[4,4,0,0]} isAnimationActive={false}/></BarChart></ResponsiveContainer></div></section>;
}
export function PremiumOverview({user}: {user:Person}) {
  const [stats,setStats] = useState<Stats|null>(null);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");
  const [revision,setRevision] = useState(0);
  const [updated,setUpdated] = useState("");
  useEffect(() => {
    const c = new AbortController();
    const timer = window.setTimeout(() => c.abort("timeout"), 15000);
    apiRequest<{stats:Stats}>("/api/dashboard/stats",{signal:c.signal}).then(r => {
      if (c.signal.aborted) { if (c.signal.reason === "timeout") throw new Error("Timeout"); return; }
      setStats(validStats(r.stats));
      setUpdated(new Date().toLocaleTimeString("en-BD",{timeZone:"Asia/Dhaka",hour:"2-digit",minute:"2-digit"}));
      setError("");
    }).catch(e => {
      if (c.signal.aborted && c.signal.reason !== "timeout") return;
      setError(c.signal.reason === "timeout" ? "Statistics took too long. Try again." : e instanceof Error ? e.message : "Unable to load statistics.");
      setStats(null); setUpdated("");
    }).finally(() => {
      window.clearTimeout(timer);
      if (!c.signal.aborted || c.signal.reason === "timeout") setLoading(false);
    });
    return () => { window.clearTimeout(timer); c.abort(); };
  }, [revision]);

  const quick = actions[user.role];
  const cards: {label:string; value:number|string|undefined; icon:Glyph; tone:string}[] = [
    {label:user.role === "donor" ? "My requests" : "Total requests",value:stats?.total,icon:"requests",tone:"rose"},
    {label:"Pending",value:stats?.pending,icon:"clock",tone:"amber"},
    {label:"In progress",value:stats?.inprogress,icon:"progress",tone:"blue"},
    {label:"Completed",value:stats?.done,icon:"check",tone:"mint"},
    {label:"Canceled",value:stats?.canceled,icon:"cancel",tone:"coral"},
    ...(user.role !== "donor" ? [
      {label:"Active donors",value:stats?.donorCount,icon:"heart" as const,tone:"violet"},
      {label:"Test funding",value:stats?.fundingTotal === undefined ? undefined : money.format(stats.fundingTotal / 100),icon:"funding" as const,tone:"teal"}
    ] : [])
  ];
  const chart = stats ? chartParts(stats) : null;
  const gradient = chart?.total
    ? "conic-gradient(" + chart.parts.filter(p=>p.count > 0).map(p=>p.color+" "+p.start+"% "+p.end+"%").join(", ") + ")"
    : "#f0e9ee";
  const firstName = user.name.trim().split(/\s+/)[0] || "donor";
  return <>
    <section className="bb-p7-welcome" aria-labelledby="bb-p7-welcome-title">
      <div className="bb-p7-welcome-copy">
        <span className="bb-p7-role">{roleNames[user.role]} dashboard</span>
        <h2 id="bb-p7-welcome-title">Welcome, {firstName}.</h2>
        <p>{user.role==="donor"?"Find support, track your requests and stay connected.":user.role==="volunteer"?"Coordinate requests and connect with the donor community.":"Oversee donation requests, community accounts and test funding."}</p>
        <div className="bb-p7-welcome-actions"><Link href={quick[0].href} className="bb-p7-white-action"><Icon name={quick[0].icon}/>{quick[0].label}<Icon name="arrow"/></Link>
          <Link href="/dashboard/profile" className="bb-p7-ghost-action">My profile</Link></div>
      </div>
      {user.role==="donor" && <div className="bb-p7-donor-card"><span className="bb-p7-donor-icon"><Icon name="drop"/></span><span>Blood group</span><strong>{user.bloodGroup || "-"}</strong>{user.district && <span>{user.district}</span>}</div>}
      {user.role!=="donor" && <div className="bb-p7-welcome-art" aria-hidden="true"><span className="bb-p7-orbit bb-p7-orbit-one"/><span className="bb-p7-orbit bb-p7-orbit-two"/><div className="bb-p7-heart"><Icon name="heart"/></div><div className="bb-p7-art-plus">+</div></div>}
    </section>
    <section className="bb-p7-metrics" aria-labelledby="bb-p7-metrics-title">
      <div className="bb-p7-section-title"><div><h2 id="bb-p7-metrics-title">{user.role==="donor"?"Your request activity":"Community overview"}</h2><p>{loading?"Loading statistics...":updated?"Updated at "+updated+" (BD time)":"Statistics unavailable"}</p></div>
        <button type="button" disabled={loading} className="bb-p7-refresh" onClick={()=>{setLoading(true);setError("");setRevision(v=>v+1)}}><Icon name="refresh"/><span>Refresh</span></button></div>
      {error && <p className="bb-error" role="alert">{error}</p>}
      <div className={"bb-p7-card-grid"+(user.role==="donor"?" bb-p7-donor-grid":"")}>
        {cards.map(c=><article className={"bb-p7-metric bb-p7-"+c.tone} key={c.label}>
          <div className="bb-p7-metric-top"><span className="bb-p7-icon"><Icon name={c.icon}/></span><span>{c.label}</span></div>
          <strong><AnimatedMetric value={c.value}/></strong>
          {c.label==="Test funding" && <small>Test mode only</small>}
        </article>)}
      </div>
    </section>
    {stats?.trends && <ActivityChart trends={stats.trends}/>}
    <div className="bb-p7-insights">
      <section className="bb-panel bb-p7-chart-panel" aria-labelledby="bb-p7-chart-title">
        <div className="bb-p7-section-title"><div><h2 id="bb-p7-chart-title">Request status</h2><p>{user.role==="donor"?"Your donation requests":"All community requests"}</p></div></div>
        {chart ? <>
          <div className="bb-p7-chart-body">
            <div className="bb-p7-donut-wrap"><div className="bb-p7-donut" style={{background:gradient}} aria-hidden="true"><div><strong>{fmt.format(chart.total)}</strong><span>Total requests</span></div></div><div className="bb-p7-completion"><Icon name="check"/><span>{chart.total ? chart.completion+"% completed" : "No requests yet"}</span></div></div>
            <div className="bb-p7-chart-list">
              {chart.parts.map(s=><div className="bb-p7-chart-row" key={s.id}>
                <div><span className="bb-p7-dot" style={{background:s.color}}/><span>{s.label}</span><strong>{fmt.format(s.count)}</strong></div>
                <div className="bb-p7-track" aria-hidden="true"><span style={{width:s.share+"%",background:s.color}}/></div>
              </div>)}
            </div>
          </div>
          <p className="bb-p7-chart-note">Completion percentage is completed requests divided by all recorded requests, including canceled requests.</p>
        </>:<div className="bb-p7-chart-empty" role="status">{loading?"Loading request activity...":"Request activity unavailable."}</div>}
      </section>
      <section className="bb-panel bb-p7-quick" aria-labelledby="bb-p7-quick-title">
        <div className="bb-p7-section-title"><div><h2 id="bb-p7-quick-title">Quick actions</h2><p>Your most useful shortcuts</p></div></div>
        {quick.map(a=><Link className={"bb-p7-action bb-p7-"+a.tone} href={a.href} key={a.href}><span className="bb-p7-icon"><Icon name={a.icon}/></span><span className="bb-p7-action-copy"><strong>{a.label}</strong><small>{a.description}</small></span><span className="bb-p7-action-arrow"><Icon name="arrow"/></span></Link>)}
      </section>
    </div>
  </>;
}