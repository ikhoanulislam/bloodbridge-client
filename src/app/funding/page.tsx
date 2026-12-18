import {Suspense} from "react";
import {FundingPage} from "@/components/funding/funding";
export default function Page(){return <Suspense fallback={<main>Loading funding...</main>}><FundingPage/></Suspense>;}