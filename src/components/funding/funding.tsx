"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { apiRequest, ApiError } from "@/lib/api-client";
import { CommunityFunding } from "./community";
import "./funding.css";
type Row={id:string;name:string;amount:number;currency:string;status:"pending"|"paid"|"expired"|"failed";createdAt:string};
type History={items:Row[];total:number;page:number;pages:number;totalPaid:number;paidCount:number;scope:"all"|"mine"};
const money=(n:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(n/100);
const message=(e:unknown)=>e instanceof Error?e.message:"Unable to complete the request.";
function Shell({children}:{children:ReactNode}){return <div className="bf-page"><header><Link href="/" className="bf-logo"><span>♥</span>blood<b>bridge</b></Link><nav><Link href="/funding">Funding</Link><Link href="/funding/history">Funding history</Link><Link href="/dashboard">Dashboard</Link></nav></header><main>{children}</main><footer>BloodBridge · Educational test payments only.</footer></div>;}
export function FundingPage(){
  const [amount,setAmount]=useState("10"),[busy,setBusy]=useState(false),[error,setError]=useState(""),[login,setLogin]=useState(false);
  const params=useSearchParams();
  const busyRef=useRef(false);
  async function checkout(e:FormEvent){e.preventDefault();if(busyRef.current)return;setError("");setLogin(false);const value=Number(amount);if(!Number.isFinite(value)||value<5||value>500||Math.round(value*100)/100!==value){setError("Enter $5–$500, with up to two decimal places.");return;}
    busyRef.current=true;setBusy(true);
    try{const r=await apiRequest<{url:string}>("/api/funding/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({amount:Math.round(value*100)})});const url=new URL(r.url);if(url.protocol!=="https:"||url.hostname!=="checkout.stripe.com")throw new Error("Invalid checkout address.");window.location.assign(url.href);}
    catch(e){setError(message(e));setLogin(e instanceof ApiError&&e.status===401);setBusy(false);busyRef.current=false;}
  }
  return <Shell><CommunityFunding canceled={params.get("canceled")==="1"}><form className="bf-card" onSubmit={checkout}><h2>Make a test contribution</h2><p>Choose an amount in US dollars.</p><div className="bf-presets">{[5,10,25,50].map(n=><button type="button" disabled={busy} className={Number(amount)===n?"bf-selected":""} key={n} onClick={()=>setAmount(String(n))}>${n}</button>)}</div><label>Amount (USD)<input type="number" min="5" max="500" step="0.01" required value={amount} onChange={e=>setAmount(e.target.value)} disabled={busy}/></label>{error&&<p className="bf-error" role="alert">{error}</p>}{login&&<Link href="/login">Sign in to continue</Link>}<button className="bf-primary" disabled={busy} type="submit">{busy?"Opening test checkout…":"Continue to Stripe"}</button><small>Card details are entered on Stripe, not BloodBridge. Use test card numbers only.</small></form></CommunityFunding></Shell>;
}
export function FundingSuccess(){
  const params=useSearchParams(),sessionId=params.get("session_id")??"";
  const [item,setItem]=useState<Row|null>(null),[error,setError]=useState(""),[loading,setLoading]=useState(true),[retry,setRetry]=useState(0);
  const requestKey=JSON.stringify([sessionId,retry]);
  const [previousRequestKey,setPreviousRequestKey]=useState("");
  if(previousRequestKey!==requestKey){setPreviousRequestKey(requestKey);setLoading(true);setError("");setItem(null);if(!sessionId){setError("No test checkout session provided.");setLoading(false);}}
  useEffect(()=>{const c=new AbortController();if(!sessionId)return;apiRequest<{item:Row}>("/api/funding/confirm",{method:"POST",signal:c.signal,headers:{"Content-Type":"application/json"},body:JSON.stringify({sessionId})}).then(r=>{if(!c.signal.aborted)setItem(r.item);}).catch(e=>{if(!c.signal.aborted)setError(message(e));}).finally(()=>{if(!c.signal.aborted)setLoading(false);});return()=>c.abort();},[sessionId,retry]);
  return <Shell><section className="bf-card bf-confirm"><div className="bf-test">TEST MODE</div>{loading?<h1>Verifying payment…</h1>:error?<><h1>Could not verify checkout</h1><p className="bf-error">{error}</p><button onClick={()=>setRetry(n=>n+1)}>Retry verification</button><Link href="/login">Sign in if needed</Link></>:item?<><h1>{item.status==="paid"?"Test payment confirmed":"Payment not confirmed yet"}</h1><strong className="bf-amount">{money(item.amount)}</strong><p>Status: {item.status}</p>{item.status==="pending"&&<button onClick={()=>setRetry(n=>n+1)}>Check again</button>}</>:null}<p>No real funds have been transferred.</p><Link className="bf-primary" href="/funding/history">Funding history</Link><Link href="/funding">Back to funding</Link></section></Shell>;
}
export function FundingHistory(){
  const [page,setPage]=useState(1),[data,setData]=useState<History|null>(null),[error,setError]=useState(""),[loading,setLoading]=useState(true);
  const requestKey=JSON.stringify([page]);
  const [previousRequestKey,setPreviousRequestKey]=useState(JSON.stringify([page]));
  if(previousRequestKey!==requestKey){setPreviousRequestKey(requestKey);setData(null);setError("");setLoading(true);}
  useEffect(()=>{const c=new AbortController();apiRequest<History>("/api/funding/history?page="+page,{signal:c.signal}).then(r=>{if(!c.signal.aborted)setData(r);}).catch(e=>{if(!c.signal.aborted)setError(message(e));}).finally(()=>{if(!c.signal.aborted)setLoading(false);});return()=>c.abort();},[page]);
  return <Shell><section className="bf-card bf-wide"><span className="bf-test">TEST MODE</span><h1>{data?.scope==="all"?"All funding history":"My funding history"}</h1>{loading?<p>Loading records…</p>:error?<><p className="bf-error">{error}</p><Link href="/login">Sign in</Link></>:data&&<><div className="bf-summary"><div><p>Verified test funding</p><strong>{money(data.totalPaid)}</strong></div><div><p>Confirmed test payments</p><strong>{data.paidCount}</strong></div></div><div className="bf-table" tabIndex={0} role="region" aria-label="Scrollable funding history"><table><thead><tr>{data.scope==="all"&&<th>Contributor</th>}<th>Amount</th><th>Date</th><th>Status</th></tr></thead><tbody>{data.items.map(r=><tr key={r.id}>{data.scope==="all"&&<td>{r.name}</td>}<td>{money(r.amount)}</td><td>{new Date(r.createdAt).toLocaleDateString()}</td><td><span className={"bf-state bf-"+r.status}>{r.status}</span></td></tr>)}</tbody></table>{!data.items.length&&<p>No contributions yet.</p>}</div><div className="bf-pager"><button disabled={page<=1} onClick={()=>setPage(n=>n-1)}>Previous</button><span>Page {page} of {Math.max(1,data.pages)}</span><button disabled={page>=data.pages} onClick={()=>setPage(n=>n+1)}>Next</button></div></>}<Link href="/funding">Make a test contribution →</Link></section></Shell>;
}