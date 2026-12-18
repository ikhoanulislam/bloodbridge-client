import { Suspense } from "react";
import Workspace from "@/components/dashboard/workspace";
async function EditPage({params}:{params:Promise<{id:string}>}){const {id}=await params;return <Workspace view="edit" requestId={id}/>;}
export default function Page({params}:{params:Promise<{id:string}>}){return <Suspense fallback={<main>Loading request…</main>}><EditPage params={params}/></Suspense>;}
