import {useEffect,useRef} from "react";
import type {FormEvent} from "react";
export function ConfirmDonation({name,email,busy,onConfirm,onCancel}:{name:string;email:string;busy:boolean;onConfirm:()=>void;onCancel:()=>void}){
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const dialog=ref.current;if(dialog&&!dialog.open)dialog.showModal();return()=>{if(dialog?.open)dialog.close();};},[]);
  function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();if(!busy)onConfirm();}
  return <dialog ref={ref} className="bd-donate-dialog" aria-labelledby="bd-donate-title" onCancel={e=>{e.preventDefault();if(!busy)onCancel();}}><form onSubmit={submit} className="bd-confirm"><h2 id="bd-donate-title">Confirm your offer</h2><label>Donor name<input readOnly value={name}/></label><label>Donor email<input readOnly value={email}/></label><p>Confirm arrangements with the hospital and do not donate unless medically eligible.</p><div className="bd-filter-actions"><button type="submit" className="bd-primary" disabled={busy}>{busy?"Confirming…":"Confirm donation"}</button><button type="button" disabled={busy} onClick={onCancel}>Cancel</button></div></form></dialog>;
}