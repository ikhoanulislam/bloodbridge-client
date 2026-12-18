"use client";
import {useEffect,useState} from "react";
import {apiRequest} from "@/lib/api-client";
type Message={id:string;name:string;email:string;subject:string;message:string;createdAt:string};
type Inbox={items:Message[];total:number;page:number;pages:number};
export function ContactInbox(){
  const [page,setPage]=useState(1),[data,setData]=useState<Inbox|null>(null),[error,setError]=useState(""),[loading,setLoading]=useState(true);
  const requestKey=JSON.stringify([page]);
  const [previousRequestKey,setPreviousRequestKey]=useState(JSON.stringify([page]));
  if(previousRequestKey!==requestKey){setPreviousRequestKey(requestKey);setData(null);setError("");setLoading(true);}
  useEffect(()=>{const c=new AbortController();apiRequest<Inbox>("/api/admin/contact-messages?page="+page,{signal:c.signal}).then(v=>{if(!c.signal.aborted)setData(v);}).catch(e=>{if(!c.signal.aborted)setError(e instanceof Error?e.message:"Unable to load messages.");}).finally(()=>{if(!c.signal.aborted)setLoading(false);});return()=>c.abort();},[page]);
  return <section className="bb-panel"><h2>Contact inbox</h2>{loading&&<p role="status">Loading messages…</p>}{error&&<p role="alert" className="bb-error">{error}</p>}{data&&<><p className="bb-muted">{data.total} messages received</p>{data.items.length?data.items.map(m=><article key={m.id} style={{borderBottom:"1px solid #e8e3df",padding:"20px 0",overflowWrap:"anywhere"}}><h3>{m.subject}</h3><p className="bb-muted">{m.name} · {m.email} · {new Date(m.createdAt).toLocaleString("en-GB",{timeZone:"Asia/Dhaka"})}</p><p style={{whiteSpace:"pre-wrap",marginTop:10}}>{m.message}</p></article>):<p>No contact messages yet.</p>}<div className="bb-row-actions" style={{marginTop:20}}><button disabled={page<=1} onClick={()=>setPage(n=>n-1)}>Previous</button><span>Page {page} of {Math.max(1,data.pages)}</span><button disabled={page>=data.pages} onClick={()=>setPage(n=>n+1)}>Next</button></div></>}</section>;
}