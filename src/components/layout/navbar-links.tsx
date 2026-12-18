"use client";
import Link from "next/link";
import {useSession} from "@/lib/auth-client";
import "./navbar-final.css";
export function NavbarLinks(){
  const {data:session}=useSession();
  return <div className="nav-links bb-final-nav"><Link href="/donation-requests">Donation requests</Link><Link href="/search-donors">Find donors</Link>{session?.user&&<Link href="/funding">Funding</Link>}<Link href="/#how-it-works">How it works</Link><Link href="/#contact">Contact</Link></div>;
}