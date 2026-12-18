"use client";

import Link from "next/link";
import { useState } from "react";
import { useSession, signOut } from "@/lib/auth-client";

export function NavbarActions() {
  const { data: session, isPending } = useSession();

  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");

  async function handleLogout() {
    setSigningOut(true);
    setError("");

    try {
      const result = await signOut();

      if (result.error) {
        throw new Error("Unable to sign out.");
      }

      window.location.replace("/");
    } catch {
      setError("Sign out failed. Please try again.");
    } finally {
      setSigningOut(false);
    }
  }

  if (isPending) {
    return (
      <div className="nav-actions">
        <span className="text-sm text-neutral-500">
          Loading...
        </span>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="nav-actions">
        <Link href="/login" className="login-link">
          Log in
        </Link>

        <Link
          href="/register"
          className="button button-dark button-small"
        >
          Become a donor <span aria-hidden="true">→</span>
        </Link>
      </div>
    );
  }

  const user = session.user;
  const initial = user.name.trim().charAt(0).toUpperCase() || "U";

  return (
    <div className="nav-actions">
      <details className="relative z-50">
        <summary className="flex cursor-pointer list-none items-center gap-3 rounded-lg px-3 py-2 [&::-webkit-details-marker]:hidden">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#a51d38] font-semibold text-white">
            {initial}
          </span>

          <span className="hidden max-w-32 truncate text-sm font-semibold sm:block">
            {user.name}
          </span>

          <span aria-hidden="true">⌄</span>
        </summary>

        <div className="absolute right-0 top-full mt-3 w-64 rounded-xl border border-neutral-200 bg-white p-2 text-neutral-900 shadow-xl">
          <div className="border-b border-neutral-100 px-4 py-3">
            <p className="truncate font-semibold">
              {user.name}
            </p>

            <p className="truncate text-xs text-neutral-500">
              {user.email}
            </p>
          </div>

          <Link
            href="/dashboard"
            className="block rounded-lg px-4 py-3 text-sm font-medium hover:bg-neutral-100"
          >
            Dashboard
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="w-full rounded-lg px-4 py-3 text-left text-sm font-medium text-[#a51d38] hover:bg-red-50 disabled:opacity-50"
          >
            {signingOut ? "Signing out..." : "Sign out"}
          </button>

          {error && (
            <p role="alert" className="px-4 py-2 text-xs text-red-700">
              {error}
            </p>
          )}
        </div>
      </details>
    </div>
  );
}
