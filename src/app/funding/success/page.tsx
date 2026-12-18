import {Suspense} from "react";
import {FundingSuccess} from "@/components/funding/funding";
export default function Page(){return <Suspense fallback={<main>Verifying checkout...</main>}><FundingSuccess/></Suspense>;}