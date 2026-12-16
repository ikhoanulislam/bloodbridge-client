import Link from "next/link";
import type { ReactNode } from "react";

function BrandMark() {
  return (
    <span className="auth-brand-mark" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="25" height="25" fill="none">
        <path d="M12 2.5S4.5 11 4.5 15.3a7.5 7.5 0 0 0 15 0C19.5 11 12 2.5 12 2.5Z" fill="currentColor"/>
        <path d="M8.5 15.5a3.5 3.5 0 0 0 3.5 3.5" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    </span>
  );
}

export function AuthLayout({
  children,
  mode,
}: {
  children: ReactNode;
  mode: "login" | "register";
}) {
  return (
    <main className="auth-page">
      <section className="auth-visual">
        <Link href="/" className="auth-brand">
          <BrandMark />
          <span>blood<span>bridge</span></span>
        </Link>

        <div className="auth-visual-content">
          <span className="auth-eyebrow">A COMMUNITY BUILT ON COMPASSION</span>
          <h1>
            {mode === "login" ? (
              <>Welcome<br/>back to <span>hope.</span></>
            ) : (
              <>Your kindness<br/>can become <span>someone&apos;s tomorrow.</span></>
            )}
          </h1>
          <p>
            Every drop tells a story. Every donor makes a difference.
            Be part of a community that brings people together when it matters most.
          </p>

          <div className="auth-illustration" aria-hidden="true">
            <div className="auth-illustration-ring"/>
            <div className="auth-illustration-drop">
              <BrandMark/>
              <span>+</span>
            </div>
            <div className="auth-float auth-float-one">♥ &nbsp; Give hope</div>
            <div className="auth-float auth-float-two">One community. One mission.</div>
          </div>
        </div>

        <div className="auth-visual-footer">
          <span>DONATE. CONNECT. SAVE.</span>
          <span>MADE WITH CARE IN BANGLADESH</span>
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-mobile-brand">
          <Link href="/" className="auth-brand">
            <BrandMark/>
            <span>blood<span>bridge</span></span>
          </Link>
        </div>
        <div className="auth-form-content">{children}</div>
        <p className="auth-legal">
          By continuing, you agree to use BloodBridge responsibly.
        </p>
      </section>
    </main>
  );
}

