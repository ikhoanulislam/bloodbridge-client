"use client";
import {useRef,useState,type FormEvent} from "react";
import "./contact.css";

const phone=(process.env.NEXT_PUBLIC_CONTACT_PHONE||"").trim();
const dial=phone.replace(/[^+0-9]/g,"");
const validPhone=/^\+?[0-9]{7,15}$/.test(dial);
export function ContactSection(){
  const [busy,setBusy]=useState(false),[error,setError]=useState(""),[sent,setSent]=useState(false);
  const lock=useRef(false);
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(lock.current)return;
    const form=e.currentTarget,values=new FormData(form);
    const body=Object.fromEntries(values.entries());
    lock.current=true;setBusy(true);setError("");setSent(false);
    try{
      const response=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),signal:AbortSignal.timeout(15000)});
      const data=await response.json();
      if(!response.ok||data.success!==true)throw new Error(response.status===429?"Please try again later.":response.status===400?"Please check the form and try again.":"Unable to send your message.");
      form.reset();setSent(true);
    }catch(err){setError(err instanceof Error?err.message:"Unable to send your message.");}
    finally{lock.current=false;setBusy(false);}
  }
  return <section className="bb-contact container" id="contact">
    <div className="bb-contact-copy"><span className="eyebrow">CONTACT US</span><h2>Let’s stay <span>connected.</span></h2><p>Have a question about BloodBridge or need help using the platform? Send a message to the team.</p><div className="bb-contact-detail"><strong>Contact number</strong>{validPhone?<a href={"tel:"+dial}>{phone}</a>:<p>+880 1XX-XXXXXXX (Demo)<br/>Use the contact form to send a message.</p>}<span>Bangladesh</span></div><p className="bb-contact-note">For medical emergencies, contact your local emergency medical services. Do not submit medical records, passwords or sensitive information here.</p></div>
    <form className="bb-contact-form" onSubmit={submit} aria-busy={busy}>
      <div className="bb-contact-grid"><label>Full name<input name="name" autoComplete="name" required maxLength={80} placeholder="Your name" disabled={busy}/></label><label>Email address<input name="email" autoComplete="email" type="email" required maxLength={160} placeholder="you@example.com" disabled={busy}/></label></div>
      <label>Subject<input name="subject" required maxLength={120} placeholder="How can we help?" disabled={busy}/></label>
      <label>Message<textarea name="message" required minLength={10} maxLength={1500} rows={5} placeholder="Write your message…" disabled={busy}/></label>
      <div className="bb-contact-trap" aria-hidden="true"><label>Leave empty<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
      <small>Your message and contact details will be stored for the BloodBridge administrator to review.</small>
      {error&&<p className="bb-contact-error" role="alert">{error}</p>}{sent&&<p className="bb-contact-success" role="status">Message received. Thank you for contacting BloodBridge.</p>}
      <button className="button button-primary" type="submit" disabled={busy}>{busy?"Sending…":"Send message →"}</button>
    </form>
  </section>;
}