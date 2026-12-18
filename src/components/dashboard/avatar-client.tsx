"use client";
/* eslint-disable @next/next/no-img-element */

import { useState, type ChangeEvent } from "react";
import { apiRequest } from "@/lib/api-client";

const inputTypes = ["image/jpeg","image/png","image/webp"];
export function hostedAvatar(value?: string|null): string|undefined {
  try {
    if(!value)return undefined;
    const u=new URL(value);
    return u.protocol==="https:"&&u.hostname==="i.ibb.co"&&!u.username&&!u.password&&!u.port?u.href:undefined;
  } catch { return undefined; }
}
export async function uploadAvatar(file:File):Promise<string>{
  if(!inputTypes.includes(file.type)||file.size>5*1024*1024)throw new Error("Choose a JPG, PNG or WebP image up to 5 MB.");
  const bitmap=await createImageBitmap(file);
  try {
    const canvas=document.createElement("canvas");
    const scale=Math.min(1,512/Math.max(bitmap.width,bitmap.height));
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));
    canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const ctx=canvas.getContext("2d");
    if(!ctx)throw new Error("Image processing is unavailable.");
    ctx.fillStyle="#fff";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    const data=canvas.toDataURL("image/jpeg",0.82);
    const image=data.split(",")[1];
    if(!image||image.length>546136)throw new Error("Choose a smaller photo.");
    const response=await apiRequest<{success:boolean;image:string}>("/api/profile/avatar",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({image})});
    if(!response.success||!hostedAvatar(response.image))throw new Error("Image upload failed.");
    return response.image;
  } finally { bitmap.close(); }
}
export function AccountAvatar({name,image,large=false}:{name:string;image?:string|null;large?:boolean}){
  const url=hostedAvatar(image);
  const [failed,setFailed]=useState(false);
  return <div className={"bb-avatar"+(large?" bb-avatar-large":"")}>{url&&!failed?<img src={url} alt="" referrerPolicy="no-referrer" onError={()=>setFailed(true)} style={{width:"100%",height:"100%",objectFit:"cover",borderRadius:"50%"}}/>:name.charAt(0).toUpperCase()}</div>;
}
export function AvatarEditor({onSaved}:{onSaved:()=>Promise<void>}){
  const [file,setFile]=useState<File|null>(null),[busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[error,setError]=useState("");
  function choose(e:ChangeEvent<HTMLInputElement>){setError("");setNotice("");setFile(e.target.files?.[0]??null);}
  async function save(){if(!file||busy)return;setBusy(true);setError("");setNotice("");try{await uploadAvatar(file);await onSaved();setNotice("Profile photo updated.");setFile(null);}catch(e){setError(e instanceof Error?e.message:"Upload failed.");}finally{setBusy(false);}}
  return <section className="bb-avatar-editor"><h3>Profile photo</h3><p className="bb-muted">JPG, PNG or WebP up to 5 MB. Photos are hosted by ImgBB and can be accessed by anyone with the image URL. Do not upload private or sensitive images.</p><label className="bb-field"><span>Choose photo</span><input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={choose}/></label><button type="button" className="bb-primary" disabled={!file||busy} onClick={()=>void save()}>{busy?"Uploading…":"Upload photo"}</button>{error&&<p className="bb-error" role="alert">{error}</p>}{notice&&<p className="bb-success" role="status">{notice}</p>}</section>;
}