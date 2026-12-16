"use client";

import Link from "next/link";
import { useState } from "react";

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("Authentication is not connected yet. Backend integration is coming next.");
  }

  return (
    <>
      <div className="auth-heading">
        <span className="auth-eyebrow">WELCOME BACK</span>
        <h2>Sign in to your account</h2>
        <p>Continue your journey of making a difference.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <label htmlFor="login-email">Email address</label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />

        <div className="auth-label-row">
          <label htmlFor="login-password">Password</label>
        </div>
        <div className="auth-password-wrap">
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <button type="button" onClick={() => setShowPassword(!showPassword)}>
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        {error && <p className="auth-message" role="alert">{error}</p>}

        <button className="auth-submit" type="submit">
          Sign in <span>→</span>
        </button>
      </form>

      <p className="auth-switch">
        New to BloodBridge? <Link href="/register">Create an account</Link>
      </p>
    </>
  );
}
