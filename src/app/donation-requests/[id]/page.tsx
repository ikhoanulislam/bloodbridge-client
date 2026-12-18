import { Suspense } from "react";
import { RequestDetails } from "@/components/discovery/discovery";
export default function Page(){return <Suspense fallback={<main style={{padding:32}}>Loading donation request...</main>}><RequestDetails/></Suspense>;}