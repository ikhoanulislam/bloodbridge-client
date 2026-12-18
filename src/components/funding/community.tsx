"use client";
import { LoadingSkeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import {useEffect,useState,type ReactNode} from "react";
import {apiRequest,ApiError} from "@/lib/api-client";
import "./community.css";

type Contribution={id:string;name:string;amount:number;date:string};
type Community={items:Contribution[];total:number;page:number;pages:number;totalPaid:number};
const money=(n:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(n/100);
export function CommunityFunding({children,canceled=false}:{children:ReactNode;canceled?:boolean}){
  const [page,setPage]=useState(1),[data,setData]=useState<Community|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState(""),[unauthorized,setUnauthorized]=useState(false),[retry,setRetry]=useState(0),[giving,setGiving]=useState(canceled);
  const requestKey=JSON.stringify([page,retry]);
  const [previousRequestKey,setPreviousRequestKey]=useState(requestKey);
  if(previousRequestKey!==requestKey){setPreviousRequestKey(requestKey);setLoading(true);setError("");setUnauthorized(false);setData(null);}
  useEffect(()=>{
    const controller=new AbortController();
    apiRequest<Community>("/api/funding/community?page="+page,{signal:controller.signal})
      .then(result=>{if(!controller.signal.aborted)setData(result);})
      .catch((err:unknown)=>{if(!controller.signal.aborted){setUnauthorized(err instanceof ApiError&&err.status===401);setError(err instanceof Error?err.message:"Unable to load contributions.");}})
      .finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return()=>controller.abort();
  },[page,retry]);
  if(loading)return <section className="bf-card bf-wide"><LoadingSkeleton label="Loading community funding" /></section>;
  if(error||!data)return <section className="bf-card bf-wide"><h1>{unauthorized?"Sign in to view funding":"Funding unavailable"}</h1><p role="alert" className="bf-error">{error||"No response received."}</p>{unauthorized?<Link href="/login" className="bf-primary">Sign in</Link>:<button type="button" onClick={()=>setRetry(n=>n+1)}>Try again</button>}</section>;
  return <>
    <section className="bf-hero"><div><span className="bf-test">TEST MODE · NO REAL CHARGES</span><h1>Community funding</h1><p>Support BloodBridge through educational test contributions. Verified test payments are listed for signed-in members.</p></div><div aria-hidden="true" className="bf-heart">♥</div></section>
    <section className="bf-card bf-wide">
      <div className="bf-community-head"><div><h2>Funding contributions</h2><p>Confirmed test payments from the community.</p></div><button type="button" className="bf-primary" aria-expanded={giving} aria-controls={giving?"bf-give-form":undefined} onClick={()=>setGiving(v=>!v)}>{giving?"Close form":"+ Give Fund"}</button></div>
      {canceled&&<p className="bf-info">Checkout was canceled. No payment has been confirmed.</p>}
      {giving&&<div id="bf-give-form" className="bf-give-form"><p>Your account name, amount and payment date will be visible to signed-in members after a successful test contribution.</p>{children}</div>}
      <div className="bf-summary"><div><p>Total confirmed test funding</p><strong>{money(data.totalPaid)}</strong></div><div><p>Successful contributions</p><strong>{data.total}</strong></div></div>
      <div className="bf-table"><table><thead><tr><th scope="col">Contributor name</th><th scope="col">Amount (USD)</th><th scope="col">Date</th><th scope="col">Status</th></tr></thead><tbody>{data.items.map(r=><tr key={r.id}><td>{r.name}</td><td>{money(r.amount)}</td><td>{new Date(r.date).toLocaleDateString("en-GB",{timeZone:"Asia/Dhaka"})}</td><td><span className="bf-state bf-paid">Confirmed</span></td></tr>)}</tbody></table>{!data.items.length&&<p className="bf-empty-community">No successful test contributions yet.</p>}</div>
      <div className="bf-pager"><button disabled={page<=1} onClick={()=>setPage(n=>n-1)}>Previous</button><span>Page {page} of {Math.max(1,data.pages)}</span><button disabled={page>=data.pages} onClick={()=>setPage(n=>n+1)}>Next</button></div>
      <Link href="/funding/history">View funding history →</Link>
    </section>
  </>;
}