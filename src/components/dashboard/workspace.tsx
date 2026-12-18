"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { apiRequest, ApiError } from "@/lib/api-client";
import { signOut } from "@/lib/auth-client";
import locations from "@/data/bangladesh-locations.json";
import { AccountAvatar, AvatarEditor } from "./avatar-client";
import { ContactInbox } from "./contact-inbox";
import "./workspace.css";
import { SpotlightSettings } from "@/components/community/spotlight-settings";

type Role = "donor" | "volunteer" | "admin";
type Status = "pending" | "inprogress" | "done" | "canceled";
type View = "overview" | "profile" | "create" | "mine" | "manage" | "users" | "contact";
type User = { id: string; name: string; email: string; role: Role; status: "active" | "blocked"; image?: string | null; bloodGroup: string; division: string; district: string; upazila: string };
type Fields = { recipientName: string; bloodGroup: string; division: string; district: string; upazila: string; hospitalName: string; fullAddress: string; donationDate: string; donationTime: string; requestMessage: string };
type Donation = Fields & { id: string; requesterName: string; requesterEmail?: string; requesterId: string; status: Status; donorName?: string; donorEmail?: string };
type PageData<T> = { success: boolean; items: T[]; total: number; page: number; pages: number };
type Stats = Record<Status, number> & { total: number; donorCount?: number; fundingTotal?: number };
type UserResponse = { success: boolean; user: User };
type Location = Pick<Fields,"division"|"district"|"upazila">;
const groups = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];
const statusNames: Record<Status,string> = {pending:"Pending",inprogress:"In progress",done:"Completed",canceled:"Canceled"};
const blank: Fields = {recipientName:"",bloodGroup:"",division:"",district:"",upazila:"",hospitalName:"",fullAddress:"",donationDate:"",donationTime:"",requestMessage:""};
const links: {view:View;href:string;label:string;symbol:string;roles:Role[]}[] = [
  {view:"overview",href:"/dashboard",label:"Overview",symbol:"◫",roles:["donor","volunteer","admin"]},
  {view:"profile",href:"/dashboard/profile",label:"My profile",symbol:"◎",roles:["donor","volunteer","admin"]},
  {view:"create",href:"/dashboard/create-donation-request",label:"Create request",symbol:"+",roles:["donor"]},
  {view:"mine",href:"/dashboard/my-donation-requests",label:"My requests",symbol:"☷",roles:["donor"]},
  {view:"manage",href:"/dashboard/all-blood-donation-requests",label:"All requests",symbol:"☷",roles:["volunteer","admin"]},
  {view:"users",href:"/dashboard/all-users",label:"Manage users",symbol:"♙",roles:["admin"]},
  {view:"contact",href:"/dashboard/contact-messages",label:"Contact inbox",symbol:"✉",roles:["admin"]},
];
function message(err:unknown){ return err instanceof Error ? err.message : "Something went wrong."; }
function json(method:string, body:unknown): RequestInit { return {method,headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}; }
function Field({label,children}:{label:string;children:ReactNode}) {return <label className="bb-field"><span>{label}</span>{children}</label>;}
function BloodGroup({value,onChange}:{value:string;onChange:(s:string)=>void}){return <Field label="Blood group"><select required value={value} onChange={e=>onChange(e.target.value)}><option value="">Select group</option>{groups.map(g=><option key={g}>{g}</option>)}</select></Field>;}
function LocationSelect({value,onChange}:{value:Location;onChange:(v:Location)=>void}){
  const divisions=[...locations.data].sort((a,b)=>a.name.en.localeCompare(b.name.en));
  const districts=[...(divisions.find(v=>v.name.en===value.division)?.district??[])].sort((a,b)=>a.name.en.localeCompare(b.name.en));
  const upazilas=[...(districts.find(v=>v.name.en===value.district)?.upazila??[])].sort((a,b)=>a.name.en.localeCompare(b.name.en));
  return <>
    <Field label="Division"><select required value={value.division} onChange={e=>onChange({division:e.target.value,district:"",upazila:""})}><option value="">Select division</option>{divisions.map(d=><option key={d.id}>{d.name.en}</option>)}</select></Field>
    <Field label="District"><select required disabled={!value.division} value={value.district} onChange={e=>onChange({...value,district:e.target.value,upazila:""})}><option value="">Select district</option>{districts.map(d=><option key={d.id}>{d.name.en}</option>)}</select></Field>
    <Field label="Upazila"><select required disabled={!value.district} value={value.upazila} onChange={e=>onChange({...value,upazila:e.target.value})}><option value="">Select upazila</option>{upazilas.map(d=><option key={d.id}>{d.name.en}</option>)}</select></Field>
  </>;
}
function StatusPill({status}:{status:Status}){return <span className={"bb-pill bb-"+status}>{statusNames[status]}</span>;}
function Pagination({page,pages,onChange}:{page:number;pages:number;onChange:(n:number)=>void}){return <div className="bb-pagination"><button disabled={page<=1} onClick={()=>onChange(page-1)}>Previous</button><span>Page {page} of {Math.max(1,pages)}</span><button disabled={page>=pages} onClick={()=>onChange(page+1)}>Next</button></div>;}
function RequestForm({initial,onSave,onCancel,requester}:{initial:Fields;onSave:(v:Fields)=>Promise<void>;onCancel?:()=>void;requester?:{name:string;email:string}}){
  const [value,setValue]=useState<Fields>(()=>({recipientName:initial.recipientName,bloodGroup:initial.bloodGroup,division:initial.division,district:initial.district,upazila:initial.upazila,hospitalName:initial.hospitalName,fullAddress:initial.fullAddress,donationDate:initial.donationDate,donationTime:initial.donationTime,requestMessage:initial.requestMessage})),[busy,setBusy]=useState(false),[error,setError]=useState("");
  const field=(k:keyof Fields,v:string)=>setValue(p=>({...p,[k]:v}));
  async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError("");try{await onSave(value);}catch(err){setError(message(err));}finally{setBusy(false);}}
  return <form className="bb-panel bb-form" onSubmit={submit}>
    <h2>{onCancel?"Edit donation request":"Patient & donation details"}</h2>{requester&&<div className="bb-form-grid"><Field label="Requester name (read only)"><input readOnly value={requester.name}/></Field><Field label="Requester email (read only)"><input readOnly value={requester.email}/></Field></div>}
    <p className="bb-muted">Only provide patient information with their permission. Pending requests are publicly listed.</p>
    <div className="bb-form-grid">
      <Field label="Recipient name"><input required maxLength={100} value={value.recipientName} onChange={e=>field("recipientName",e.target.value)}/></Field>
      <BloodGroup value={value.bloodGroup} onChange={v=>field("bloodGroup",v)}/>
      <LocationSelect value={value} onChange={v=>setValue(p=>({...p,...v}))}/>
      <Field label="Hospital name"><input required maxLength={160} value={value.hospitalName} onChange={e=>field("hospitalName",e.target.value)}/></Field>
      <Field label="Donation date"><input required type="date" value={value.donationDate} onChange={e=>field("donationDate",e.target.value)}/></Field>
      <Field label="Donation time (Bangladesh time)"><input required type="time" value={value.donationTime} onChange={e=>field("donationTime",e.target.value)}/></Field>
    </div>
    <Field label="Hospital address"><input required maxLength={300} value={value.fullAddress} onChange={e=>field("fullAddress",e.target.value)}/></Field>
    <Field label="Request message"><textarea required rows={4} maxLength={1000} value={value.requestMessage} onChange={e=>field("requestMessage",e.target.value)}/></Field>
    <label className="bb-consent"><input type="checkbox" required/> I have permission to share this information and have checked the details.</label>
    {error&&<p role="alert" className="bb-error">{error}</p>}
    <div className="bb-actions"><button type="submit" className="bb-primary" disabled={busy}>{busy?"Saving…":onCancel?"Save changes":"Publish request"}</button>{onCancel&&<button type="button" onClick={onCancel}>Cancel</button>}</div>
  </form>;
}
function Profile({user,onSaved}:{user:User;onSaved:()=>Promise<void>}){
  const [editing,setEditing]=useState(false);
  const values=()=>({name:user.name,bloodGroup:user.bloodGroup,division:user.division,district:user.district,upazila:user.upazila});
  const [value,setValue]=useState(values);
  const [busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[error,setError]=useState("");
  async function save(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setNotice("");setError("");try{await apiRequest("/api/profile",json("PATCH",value));await onSaved();setEditing(false);setNotice("Profile updated.");}catch(err){setError(message(err));}finally{setBusy(false);}}
  return <form className="bb-panel bb-form" onSubmit={save}><div className="bb-section-head"><h2>Profile information</h2>{!editing&&<button type="button" onClick={()=>{setValue(values());setEditing(true);setNotice("");setError("");}}>Edit profile</button>}</div>
    <div className="bb-account"><AccountAvatar key={user.image??user.id} name={user.name} image={user.image} large/><div><h2>{user.name}</h2><p className="bb-muted">{user.email}</p></div></div>
    {editing&&<AvatarEditor onSaved={onSaved}/>}<fieldset className="bb-profile-fields" disabled={!editing||busy}>
    <div className="bb-form-grid">
      <Field label="Full name"><input required maxLength={100} value={value.name} onChange={e=>setValue(p=>({...p,name:e.target.value}))}/></Field>
      <Field label="Email (read only)"><input disabled value={user.email}/></Field>
      <BloodGroup value={value.bloodGroup} onChange={v=>setValue(p=>({...p,bloodGroup:v}))}/>
      <LocationSelect value={value} onChange={v=>setValue(p=>({...p,...v}))}/>
    </div>
    </fieldset>{notice&&<p className="bb-success" role="status">{notice}</p>}{error&&<p role="alert" className="bb-error">{error}</p>}
    {editing&&<div className="bb-actions"><button className="bb-primary" type="submit" disabled={busy}>{busy?"Saving…":"Save profile"}</button><button type="button" disabled={busy} onClick={()=>{setValue(values());setEditing(false);setError("");}}>Cancel</button></div>}
  </form>;
}
function Requests({user,mode,compact=false}:{user:User;mode:"mine"|"manage";compact?:boolean}){
  const [data,setData]=useState<PageData<Donation>|null>(null),[page,setPage]=useState(1),[filter,setFilter]=useState("all"),[loading,setLoading]=useState(true),[error,setError]=useState(""),[notice,setNotice]=useState(""),[busy,setBusy]=useState(false),[editing,setEditing]=useState<Donation|null>(null),[detail,setDetail]=useState<Donation|null>(null),[revision,refresh]=useState(0);
  useEffect(()=>{const c=new AbortController();setLoading(true);setError("");setData(null);apiRequest<PageData<Donation>>("/api/requests/"+mode+"?page="+page+"&limit="+(compact?3:10)+"&status="+filter,{signal:c.signal}).then(v=>{if(!c.signal.aborted)setData(v);}).catch(e=>{if(!c.signal.aborted)setError(message(e));}).finally(()=>{if(!c.signal.aborted)setLoading(false);});return()=>c.abort();},[mode,page,filter,revision,compact]);
  async function action(r:Donation,kind:"delete"|"done"|"canceled"){
    if(!window.confirm(kind==="delete"?"Permanently delete this request?":kind==="done"?"Confirm this donation is completed?":"Cancel this request?"))return;
    setBusy(true);setError("");setNotice("");
    try{await apiRequest("/api/requests/"+r.id+(kind==="delete"?"":"/status"),kind==="delete"?{method:"DELETE"}:json("PATCH",{status:kind}));setNotice("Request updated.");setDetail(null);setPage(1);refresh(n=>n+1);}catch(e){setError(message(e));}finally{setBusy(false);}
  }
  if(compact&&mode==="mine"&&data&&!data.items.length&&!loading&&!error)return null;
  if(editing)return <RequestForm key={editing.id} initial={editing} requester={{name:editing.requesterName,email:editing.requesterEmail??""}} onCancel={()=>setEditing(null)} onSave={async v=>{await apiRequest("/api/requests/"+editing.id,json("PATCH",v));setEditing(null);setNotice("Request saved.");refresh(n=>n+1);}}/>;
  return <section className="bb-panel">
    <div className="bb-section-head"><div><h2>{compact?"Recent requests":mode==="mine"?"My donation requests":"All donation requests"}</h2><p className="bb-muted">{data?.total??0} matching requests</p></div>{compact?<Link href={mode==="mine"?"/dashboard/my-donation-requests":"/dashboard/all-blood-donation-requests"}>View all →</Link>:<select aria-label="Filter by status" value={filter} onChange={e=>{setFilter(e.target.value);setPage(1);}}><option value="all">All statuses</option>{Object.entries(statusNames).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>}</div>
    {error&&<p role="alert" className="bb-error">{error}</p>}{notice&&<p role="status" className="bb-success">{notice}</p>}
    {loading?<p className="bb-muted">Loading requests…</p>:data?.items.length?<div className="bb-table-wrap"><table><thead><tr><th>Recipient</th><th>Blood</th><th>Location</th><th>Date / time</th><th>Status</th><th>Actions</th></tr></thead><tbody>{data.items.map(r=><tr key={r.id}><td><strong>{r.recipientName}</strong><small>{r.hospitalName}</small></td><td><span className="bb-blood">{r.bloodGroup}</span></td><td>{r.district}, {r.upazila}</td><td>{r.donationDate}<small>{r.donationTime}</small></td><td><StatusPill status={r.status}/>{r.status==="inprogress"&&r.donorName&&<><small>Donor: {r.donorName}</small>{r.donorEmail&&<small>{r.donorEmail}</small>}</>}</td><td><div className="bb-row-actions"><Link className="bb-table-link" href={"/donation-requests/"+r.id}>View</Link>{(!compact||mode==="mine")&&<>{(user.role==="admin"||mode==="mine")&&r.status==="pending"&&<button disabled={busy} onClick={()=>{setDetail(null);setEditing(r);}}>Edit</button>}{r.status==="inprogress"&&<button disabled={busy} onClick={()=>void action(r,"done")}>Done</button>}{(r.status==="pending"||r.status==="inprogress")&&<button disabled={busy} onClick={()=>void action(r,"canceled")}>Cancel</button>}{(user.role==="admin"||(mode==="mine"&&(r.status==="pending"||r.status==="canceled")))&&<button className="bb-danger" disabled={busy} onClick={()=>void action(r,"delete")}>Delete</button>}</>}</div></td></tr>)}</tbody></table></div>:!error&&<div className="bb-empty"><span>♡</span><h3>No requests yet</h3><p>{mode==="mine"?"Your donation requests will appear here.":"There are no matching requests."}</p>{mode==="mine"&&<Link className="bb-primary" href="/dashboard/create-donation-request">Create a request</Link>}</div>}
    {detail&&<div className="bb-detail"><div className="bb-section-head"><h3>{detail.recipientName}</h3><button onClick={()=>setDetail(null)}>Close</button></div><p>{detail.hospitalName} · {detail.fullAddress}</p><p>{detail.requestMessage}</p>{detail.donorName&&<p>Assigned donor: {detail.donorName}</p>}</div>}
    {!compact&&data&&<Pagination page={page} pages={data.pages} onChange={setPage}/>}
  </section>;
}
function Users({user}:{user:User}){
  const [data,setData]=useState<PageData<User>|null>(null),[filter,setFilter]=useState("all"),[page,setPage]=useState(1),[revision,refresh]=useState(0),[busy,setBusy]=useState(false),[error,setError]=useState("");
  useEffect(()=>{const c=new AbortController();setData(null);setError("");apiRequest<PageData<User>>("/api/admin/users?page="+page+"&limit=10&status="+filter,{signal:c.signal}).then(v=>{if(!c.signal.aborted)setData(v);}).catch(e=>{if(!c.signal.aborted)setError(message(e));});return()=>c.abort();},[page,filter,revision]);
  async function change(u:User,v:{role?:Role;status?:"active"|"blocked"}){if(!window.confirm("Confirm this account change?"))return;setBusy(true);setError("");try{await apiRequest("/api/admin/users/"+u.id,json("PATCH",v));refresh(n=>n+1);}catch(e){setError(message(e));}finally{setBusy(false);}}
  return <section className="bb-panel"><div className="bb-section-head"><h2>Manage users</h2><select aria-label="Account status" value={filter} onChange={e=>{setFilter(e.target.value);setPage(1);}}><option value="all">All users</option><option value="active">Active</option><option value="blocked">Blocked</option></select></div>{error&&<p className="bb-error" role="alert">{error}</p>}{!data&&!error?<p>Loading users…</p>:data&&<><div className="bb-table-wrap"><table><thead><tr><th>User</th><th>Blood</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead><tbody>{data.items.map(u=><tr key={u.id}><td><div className="bb-account"><AccountAvatar key={u.image??u.id} name={u.name} image={u.image}/><div><strong>{u.name}</strong><small>{u.email}</small></div></div></td><td>{u.bloodGroup}</td><td>{u.role}</td><td><span className={"bb-pill "+(u.status==="active"?"bb-done":"bb-canceled")}>{u.status}</span></td><td>{u.role==="admin"||u.id===user.id?"Protected":<div className="bb-row-actions"><select aria-label={"Role for "+u.name} disabled={busy} value={u.role} onChange={e=>void change(u,{role:e.target.value as Role})}><option value="donor">Donor</option><option value="volunteer">Volunteer</option>{u.status==="active"&&<option value="admin">Admin</option>}</select><button disabled={busy} onClick={()=>void change(u,{status:u.status==="active"?"blocked":"active"})}>{u.status==="active"?"Block":"Unblock"}</button></div>}</td></tr>)}</tbody></table></div>{!data.items.length&&<p>No matching users.</p>}<Pagination page={page} pages={data.pages} onChange={setPage}/></>}</section>;
}
function Overview({user}:{user:User}){
  const [stats,setStats]=useState<Stats|null>(null),[error,setError]=useState("");
  useEffect(()=>{const c=new AbortController();apiRequest<{stats:Stats}>("/api/dashboard/stats",{signal:c.signal}).then(r=>{if(!c.signal.aborted)setStats(r.stats);}).catch(e=>{if(!c.signal.aborted)setError(message(e));});return()=>c.abort();},[]);
  return <><div className="bb-welcome"><div><p>{user.role} dashboard</p><h1>Welcome, {user.name.split(" ")[0]}.</h1><span>{user.role==="donor"?"Your next act of kindness can make a difference.":"Manage the BloodBridge community."}</span>{user.role==="donor"&&<Link href="/dashboard/create-donation-request" className="bb-light">+ Create donation request</Link>}</div><div className="bb-orbit" aria-hidden="true"><span>♥</span></div></div>
    {error&&<p role="alert" className="bb-error">{error}</p>}
    <div className="bb-stats">{[["Total requests",stats?.total,"◫"],["Pending",stats?.pending,"◷"],["In progress",stats?.inprogress,"↗"],["Completed",stats?.done,"✓"],["Canceled",stats?.canceled,"×"],...(user.role!=="donor"?[["Active donors",stats?.donorCount,"♡"],["Test funding",stats?.fundingTotal===undefined?"—":"$"+(stats.fundingTotal/100).toFixed(2),"$"]]:[])].map(([label,value,symbol])=><div key={String(label)} className="bb-stat"><span className="bb-stat-icon">{symbol}</span><p>{label}</p><strong>{value??"—"}</strong></div>)}</div>
    {stats&&<section className="bb-panel bb-chart"><h2>Request status</h2>{(Object.keys(statusNames) as Status[]).map(s=><div className="bb-chart-row" key={s}><span>{statusNames[s]}</span><div className="bb-track"><div className={"bb-bar bb-"+s} style={{width:(stats.total?stats[s]/stats.total*100:0)+"%"}}/></div><strong>{stats[s]}</strong></div>)}</section>}
    <Requests user={user} mode={user.role==="donor"?"mine":"manage"} compact/>
  </>;
}
export default function Workspace({view}:{view:View}){
  const router=useRouter();
  const [user,setUser]=useState<User|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState(""),[busy,setBusy]=useState(false),[menu,setMenu]=useState(false);
  const load=useCallback(async(signal?:AbortSignal)=>{const r=await apiRequest<UserResponse>("/api/profile",{signal});if(!signal?.aborted)setUser(r.user);},[]);
  useEffect(()=>{const c=new AbortController();load(c.signal).catch(e=>{if(c.signal.aborted)return;if(e instanceof ApiError&&e.status===401){router.replace("/login");return;}setError(message(e));}).finally(()=>{if(!c.signal.aborted)setLoading(false);});return()=>c.abort();},[load,router]);
  async function logout(){setBusy(true);setError("");try{const r=await signOut();if(r.error)throw new Error("Unable to sign out.");setUser(null);router.replace("/login");router.refresh();}catch(e){setError(message(e));}finally{setBusy(false);}}
  if(loading)return <div className="bb-loading" role="status"><i/> Verifying your account…</div>;
  if(!user)return <main className="bb-loading"><p role="alert">{error||"Please sign in to continue."}</p><Link href="/login">Return to sign in</Link></main>;
  const allowed=links.filter(l=>l.roles.includes(user.role));const current=allowed.find(l=>l.view===view);
  return <div className="bb-workspace"><aside className={"bb-sidebar"+(menu?" bb-menu-open":"")}><Link className="bb-brand" href="/"><span>♥</span>blood<b>bridge</b></Link><nav aria-label="Dashboard navigation">{allowed.map(l=><Link key={l.view} className={l.view===view?"bb-active":""} href={l.href} onClick={()=>setMenu(false)}><i>{l.symbol}</i>{l.label}</Link>)}<Link href="/funding"><i>$</i>Funding</Link><Link href="/funding/history"><i>☷</i>Funding history</Link></nav><div className="bb-side-bottom"><Link href="/">← Home</Link><button disabled={busy} onClick={()=>void logout()}>{busy?"Signing out…":"Sign out"}</button></div></aside>
    <div className="bb-main"><header className="bb-top"><div><button className="bb-menu-button" onClick={()=>setMenu(p=>!p)} aria-expanded={menu} aria-label="Toggle navigation">☰</button><span>Dashboard / {current?.label??"Restricted"}</span></div><Link href="/dashboard/profile" className="bb-account"><AccountAvatar key={user.image??user.id} name={user.name} image={user.image}/><div><strong>{user.name}</strong><small>{user.role}</small></div></Link></header>
      <main className="bb-content">{error&&<p className="bb-error" role="alert">{error}</p>}{!current?<div className="bb-panel"><h1>Access restricted</h1><p>Your account does not have permission to access this page.</p><Link href="/dashboard">Back to dashboard</Link></div>:<><div className="bb-page-title"><h1>{view==="overview"?"Dashboard":current.label}</h1></div>{view==="overview"&&<Overview user={user}/>}
      {view==="profile"&&<><Profile user={user} onSaved={()=>load()}/>{user.role==="donor"&&<SpotlightSettings key={user.id}/>}</>}
      {view==="create"&&<RequestForm initial={blank} requester={user} onSave={async v=>{await apiRequest("/api/requests",json("POST",v));router.push("/dashboard/my-donation-requests");}}/>}
      {view==="mine"&&<Requests user={user} mode="mine"/>}
      {view==="manage"&&<Requests user={user} mode="manage"/>}
      {view==="users"&&<Users user={user}/>} {view==="contact"&&<ContactInbox/>}</>}</main></div></div>;
}