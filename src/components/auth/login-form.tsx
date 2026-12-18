"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient, signIn } from "@/lib/auth-client";

export function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading || success) return;

    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      const { data, error: authError } = await signIn.email({
        email: normalizedEmail,
        password,
      });

      if (authError || !data?.user) {
        setError(
          authError?.message || "Unable to sign in. Please try again."
        );
        return;
      }

      const {
        data: session,
        error: sessionError,
      } = await authClient.getSession();

      if (
        sessionError ||
        !session?.user ||
        session.user.id !== data.user.id
      ) {
        setError(
          "Signed in, but browser session could not be verified."
        );
        return;
      }

      setSuccess(true);
      setPassword("");
      router.replace("/dashboard");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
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
          disabled={loading || success}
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
            disabled={loading || success}
            onChange={(event) => setPassword(event.target.value)}
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        {error && (
          <p className="auth-message" role="alert">
            {error}
          </p>
        )}

        {success && (
          <p className="auth-message auth-success" role="status">
            Signed in successfully. Welcome back!
          </p>
        )}

        <button
          className="auth-submit"
          type="submit"
          disabled={loading || success}
        >
          {loading
            ? "Signing in..."
            : success
              ? "Signed in"
              : "Sign in"}

          <span>→</span>
        </button>
      </form>

      <p className="auth-switch">
        New to BloodBridge?{" "}
        <Link href="/register">Create an account</Link>
      </p>
    </>
  );
}
