"use client";

import { LoadingSkeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ConfirmDonation } from "./confirm-dialog";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { apiRequest, ApiError } from "@/lib/api-client";
import locations from "@/data/bangladesh-locations.json";
import "./discovery.css";

type Location = {division:string;district:string;upazila:string};
type Donor = Location & {id:string;name:string;bloodGroup:string};
type Status = "pending"|"inprogress"|"done"|"canceled";
type Donation = Location & {id:string;recipientName:string;bloodGroup:string;hospitalName:string;donationDate:string;donationTime:string;status:Status;fullAddress?:string;requestMessage?:string;requesterName?:string;requesterEmail?:string;requesterId?:string;donorName?:string;donorEmail?:string};
type PageData<T> = {success:boolean;items:T[];page:number;limit:number;total:number;pages:number};
type Profile = {id:string;role:"donor"|"admin"|"volunteer";name:string;email:string;status:"active"|"blocked"};
type Filters = Location & {bloodGroup:string};
const empty:Filters={bloodGroup:"",division:"",district:"",upazila:""};
const groups=["A+","A-","B+","B-","AB+","AB-","O+","O-"];
const states:Record<Status,string>={pending:"Pending",inprogress:"In progress",done:"Completed",canceled:"Canceled"};
function message(e:unknown){return e instanceof Error?e.message:"Something went wrong.";}
async function get<T>(path:string,signal:AbortSignal):Promise<T>{
  const res=await fetch(path,{cache:"no-store",signal});
  if(!res.ok){const err=await res.json().catch(()=>null);throw new Error(err?.message||"Unable to load data.");}
  return res.json() as Promise<T>;
}
function useList<T>(path:string|null){
  const [data,setData]=useState<PageData<T>|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState(""),[revision,setRevision]=useState(0);
  const requestKey=JSON.stringify([path,revision]);
  const [previousRequestKey,setPreviousRequestKey]=useState(JSON.stringify([path,revision]));
  if(previousRequestKey!==requestKey){setPreviousRequestKey(requestKey);setError("");setData(null);setLoading(!!path);}
  useEffect(()=>{const c=new AbortController();if(!path)return;get<PageData<T>>(path,c.signal).then(r=>{if(!c.signal.aborted)setData(r);}).catch(e=>{if(!c.signal.aborted)setError(message(e));}).finally(()=>{if(!c.signal.aborted)setLoading(false);});return()=>c.abort();},[path,revision]);
  return {data,loading:!!path&&loading,error,retry:()=>setRevision(n=>n+1)};
}
function Shell({children,active}:{children:ReactNode;active:"requests"|"donors"}){
  return <div className="bb-discover"><header className="bd-header"><div className="bd-container bd-nav"><Link href="/" className="bd-brand"><span className="bd-mark">♥</span>blood<b>bridge</b></Link><nav aria-label="Public navigation"><Link className={active==="requests"?"bd-active":""} href="/donation-requests">Donation requests</Link><Link className={active==="donors"?"bd-active":""} href="/search-donors">Find donors</Link><Link href="/dashboard" className="bd-nav-account">My dashboard</Link></nav></div></header>{children}<footer className="bd-footer"><div className="bd-container"><Link href="/" className="bd-brand">blood<b>bridge</b></Link><span>Donate. Connect. Save.</span><Link href="/">Back to home →</Link></div></footer></div>;
}
function Hero({title,description,children}:{title:string;description:string;children?:ReactNode}){
  return <section className="bd-hero"><div className="bd-container bd-hero-inner"><div><h1>{title}</h1><p>{description}</p>{children}</div><div className="bd-art" aria-hidden="true"><span>♥</span></div></div></section>;
}
function Pager({page,pages,onChange}:{page:number;pages:number;onChange:(p:number)=>void}){
  return <div className="bd-pager"><button disabled={page<=1} onClick={()=>onChange(page-1)}>← Previous</button><span>Page {page} of {Math.max(1,pages)}</span><button disabled={page>=pages} onClick={()=>onChange(page+1)}>Next →</button></div>;
}
function Feedback({loading,error,retry}:{loading:boolean;error:string;retry:()=>void}){
  if(loading)return <LoadingSkeleton label="Loading results" />;
  return error?<div className="bd-feedback" role="alert"><p>{error}</p><button onClick={retry}>Try again</button></div>:null;
}
function Empty({title,text,children}:{title:string;text:string;children?:ReactNode}){return <div className="bd-empty"><span aria-hidden="true">♡</span><h2>{title}</h2><p>{text}</p>{children}</div>;}
function Pill({status}:{status:Status}){return <span className={"bd-status bd-"+status}>{states[status]}</span>;}
export function PublicRequests(){
  const [page,setPage]=useState(1);
  const {data,loading,error,retry}=useList<Donation>("/api/requests?page="+page+"&limit=9");
  return <Shell active="requests"><Hero title="Someone needs your help." description="Browse open blood donation requests and connect with a patient in need."><Link className="bd-primary" href="/dashboard/create-donation-request">Create a request</Link></Hero><main className="bd-container bd-main"><div className="bd-heading"><div><h2>Open donation requests</h2><p>{data?data.total+" pending requests":"Find a request in your community."}</p></div><Link href="/search-donors">Find a donor →</Link></div><Feedback loading={loading} error={error} retry={retry}/>{data&&(!data.items.length?<Empty title="No open requests" text="New pending requests will appear here."><Link className="bd-outline" href="/dashboard/create-donation-request">Create a request</Link></Empty>:<><div className="bd-grid">{data.items.map(r=><article key={r.id} className="bd-card"><div className="bd-card-top"><span className="bd-blood">{r.bloodGroup}</span><Pill status={r.status}/></div><h3>{r.recipientName}</h3><p className="bd-muted">{r.hospitalName}</p><dl><div><dt>Location</dt><dd>{r.upazila}, {r.district}</dd></div><div><dt>Date</dt><dd>{r.donationDate}</dd></div><div><dt>Time (Bangladesh)</dt><dd>{r.donationTime}</dd></div></dl><Link className="bd-card-link" href={"/donation-requests/"+r.id}>View request <span>→</span></Link></article>)}</div><Pager page={page} pages={data.pages} onChange={setPage}/></>)}</main></Shell>;
}
async function exportDonors(items: Donor[]) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const doc = new jsPDF();
  doc.setFontSize(19); doc.text("BloodBridge | Donor Directory", 14, 18);
  doc.setFontSize(10); doc.text("Current search page - public profile fields only", 14, 26);
  autoTable(doc, { startY: 32, head: [["Name", "Blood group", "District", "Upazila"]], body: items.map(d => [d.name, d.bloodGroup, d.district, d.upazila]), headStyles: { fillColor: [153, 27, 27] } });
  doc.save("bloodbridge-donors.pdf");
}
export function DonorSearch(){
  const [exportError,setExportError]=useState("");
  const requestedGroup = useSearchParams().get("bloodGroup") ?? "";
  const [draft,setDraft]=useState<Filters>(()=>({...empty,bloodGroup:groups.includes(requestedGroup)?requestedGroup:""})),[filters,setFilters]=useState<Filters|null>(null),[page,setPage]=useState(1);
  const divisions=[...locations.data].sort((a,b)=>a.name.en.localeCompare(b.name.en));
  const districts=[...(divisions.find(d=>d.name.en===draft.division)?.district??[])].sort((a,b)=>a.name.en.localeCompare(b.name.en));
  const upazilas=[...(districts.find(d=>d.name.en===draft.district)?.upazila??[])].sort((a,b)=>a.name.en.localeCompare(b.name.en));
  const params=new URLSearchParams({page:String(page),limit:"12"});
  for(const [k,v] of Object.entries(filters??{})){if(v)params.set(k,v);}
  const {data,loading,error,retry}=useList<Donor>(filters?"/api/donors?"+params.toString():null);
  function search(e:FormEvent<HTMLFormElement>){e.preventDefault();setPage(1);setFilters({...draft});}
  return <Shell active="donors"><Hero title="Find a blood donor." description="Search active registered donors by blood group and location."/>{/* Search results are limited to public profile fields. */}<main className="bd-container bd-main"><form className="bd-filter" onSubmit={search}><h2>Search donors</h2><div className="bd-fields"><label>Blood group<select required value={draft.bloodGroup} onChange={e=>setDraft(p=>({...p,bloodGroup:e.target.value}))}><option value="">Any group</option>{groups.map(g=><option key={g}>{g}</option>)}</select></label><label>Division<select required value={draft.division} onChange={e=>setDraft(p=>({...p,division:e.target.value,district:"",upazila:""}))}><option value="">All divisions</option>{divisions.map(d=><option key={d.id}>{d.name.en}</option>)}</select></label><label>District<select required disabled={!draft.division} value={draft.district} onChange={e=>setDraft(p=>({...p,district:e.target.value,upazila:""}))}><option value="">All districts</option>{districts.map(d=><option key={d.id}>{d.name.en}</option>)}</select></label><label>Upazila<select required disabled={!draft.district} value={draft.upazila} onChange={e=>setDraft(p=>({...p,upazila:e.target.value}))}><option value="">All upazilas</option>{upazilas.map(d=><option key={d.id}>{d.name.en}</option>)}</select></label></div><div className="bd-filter-actions"><button type="submit" className="bd-primary">Search donors</button><button type="button" onClick={()=>{setDraft(empty);setFilters(null);setPage(1);}}>Reset filters</button></div></form><div className="bd-heading"><div><h2>Registered donors</h2><p>{data?data.total+" matching donors":"Search results"}</p></div>{!!data?.items.length && <button type="button" className="bd-outline" onClick={()=>{setExportError("");void exportDonors(data.items).catch(()=>setExportError("PDF export failed. Please try again."));}}>Download page PDF</button>}</div>{exportError&&<p role="alert">{exportError}</p>}<Feedback loading={loading} error={error} retry={retry}/>{data&&(!data.items.length?<Empty title="No matching donors" text="Try another blood group or location."/>:<><div className="bd-grid">{data.items.map(d=><article className="bd-card bd-donor" key={d.id}><div className="bd-card-top"><span className="bd-avatar">{d.name.charAt(0).toUpperCase()}</span><span className="bd-blood">{d.bloodGroup}</span></div><h3>{d.name}</h3><p className="bd-muted">{d.upazila}, {d.district}</p><p className="bd-muted">{d.division}</p><Link className="bd-card-link" href="/dashboard/create-donation-request">Create donation request <span>→</span></Link></article>)}</div><Pager page={page} pages={data.pages} onChange={setPage}/></>)}<p className="bd-note">Registration does not confirm donor availability or medical eligibility. A donation must be coordinated with the hospital or blood bank.</p></main></Shell>;
}
export function RequestDetails(){
  const router=useRouter();const params=useParams<{id:string}>(),id=params.id;
  const [item,setItem]=useState<Donation|null>(null),[user,setUser]=useState<Profile|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState(""),[authRequired,setAuthRequired]=useState(false),[busy,setBusy]=useState(false),[confirming,setConfirming]=useState(false),[notice,setNotice]=useState(""),[revision,retry]=useState(0);
  const requestKey=JSON.stringify([id,revision,router]);
  const [previousRequestKey,setPreviousRequestKey]=useState(JSON.stringify([id,revision,router]));
  if(previousRequestKey!==requestKey){setPreviousRequestKey(requestKey);setLoading(true);setError("");setAuthRequired(false);setItem(null);setUser(null);}
  useEffect(()=>{const c=new AbortController();Promise.all([apiRequest<{item:Donation}>("/api/requests/"+encodeURIComponent(id),{signal:c.signal}),apiRequest<{user:Profile}>("/api/profile",{signal:c.signal})]).then(([r,p])=>{if(!c.signal.aborted){setItem(r.item);setUser(p.user);}}).catch(e=>{if(c.signal.aborted)return;if(e instanceof ApiError&&e.status===401){setAuthRequired(true);router.replace("/login");}else setError(message(e));}).finally(()=>{if(!c.signal.aborted)setLoading(false);});return()=>c.abort();},[id,revision,router]);
  async function donate(){setBusy(true);setError("");try{await apiRequest("/api/requests/"+encodeURIComponent(id)+"/donate",{method:"POST"});setConfirming(false);setNotice("Donation confirmed. Coordinate the next steps with the hospital.");toast.success("Donation confirmed");retry(n=>n+1);}catch(e){setError(message(e));}finally{setBusy(false);}}
  const own=!!item?.requesterId&&item.requesterId===user?.id;
  return <Shell active="requests"><main className="bd-container bd-main"><Link className="bd-back" href="/donation-requests">← All donation requests</Link>{loading?<Feedback loading error="" retry={()=>retry(n=>n+1)}/>:authRequired?<Empty title="Sign in to view this request" text="Request details are available to authenticated users."><Link className="bd-primary" href="/login">Sign in</Link></Empty>:!item?<Feedback loading={false} error={error||"Request unavailable."} retry={()=>retry(n=>n+1)}/>:<><div className="bd-detail"><div className="bd-detail-top"><span className="bd-blood">{item.bloodGroup}</span><div><Pill status={item.status}/><h1>{item.recipientName}</h1><p>{item.hospitalName}</p></div></div><div className="bd-detail-grid"><div><span>Division</span><strong>{item.division}</strong></div><div><span>District</span><strong>{item.district}</strong></div><div><span>Upazila</span><strong>{item.upazila}</strong></div><div><span>Donation date</span><strong>{item.donationDate}</strong></div><div><span>Time (Bangladesh)</span><strong>{item.donationTime}</strong></div><div><span>Requester</span><strong>{item.requesterName??"—"}</strong></div></div><h2>Hospital address</h2><p>{item.fullAddress??item.hospitalName}</p><h2>Request message</h2><p>{item.requestMessage??"No additional details."}</p>{item.requesterEmail&&<p>Requester email: {item.requesterEmail}</p>}{item.donorName&&<p>Assigned donor: {item.donorName}</p>}{item.donorEmail&&<p>Donor email: {item.donorEmail}</p>}{notice&&<div className="bd-success" role="status">{notice}</div>}{error&&<div className="bd-error" role="alert">{error}</div>}{item.status==="pending"&&user?.role==="donor"&&!own&&<button className="bd-primary" onClick={()=>setConfirming(true)}>Offer to donate</button>}{own&&<Link href="/dashboard/my-donation-requests" className="bd-outline">Manage my request</Link>}{confirming&&user&&<ConfirmDonation name={user.name} email={user.email} busy={busy} onConfirm={()=>void donate()} onCancel={()=>setConfirming(false)}/>}</div></>}</main></Shell>;
}