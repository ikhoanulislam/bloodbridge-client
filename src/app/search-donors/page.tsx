import { DonorSearch } from "@/components/discovery/discovery";
import { Suspense } from "react";
export default function Page(){return <Suspense fallback={<main className="bd-container bd-main" role="status">Loading donor search...</main>}><DonorSearch/></Suspense>;}