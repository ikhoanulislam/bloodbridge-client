"use client";

import Link from "next/link";
import { useState } from "react";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess(false);

    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    const confirmPassword = String(form.get("confirmPassword") || "");

    if (!name || !email || !password || !confirmPassword) {
      setError("Please complete all required fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setSuccess(true);
    setError("Registration UI validation passed. Account creation will be enabled after backend integration.");
  }

  return (
    <>
      <div className="auth-heading">
        <span className="auth-eyebrow">BECOME A LIFE SAVER</span>
        <h2>Create your account</h2>
        <p>Join a community where every donation matters.</p>
      </div>

      <form className="auth-form register-form" onSubmit={handleSubmit} noValidate>
        <div className="auth-field">
          <label htmlFor="register-name">Full name *</label>
          <input id="register-name" name="name" placeholder="Your full name" autoComplete="name" required/>
        </div>

        <div className="auth-field">
          <label htmlFor="register-email">Email address *</label>
          <input id="register-email" name="email" type="email" placeholder="you@example.com" autoComplete="email" required/>
        </div>

        <div className="auth-field">
          <label htmlFor="register-avatar">Avatar image URL</label>
          <input id="register-avatar" name="avatar" type="url" placeholder="https://example.com/avatar.jpg"/>
          <span className="auth-field-hint">Image upload integration will be added with ImageBB.</span>
        </div>

        <div className="auth-field">
          <label htmlFor="register-blood">Blood group *</label>
          <select id="register-blood" name="bloodGroup" defaultValue="" required>
            <option value="" disabled>Select your blood group</option>
            {bloodGroups.map((group) => <option key={group} value={group}>{group}</option>)}
          </select>
        </div>

        <div className="auth-field">
          <label htmlFor="register-district">District *</label>
          <input id="register-district" name="district" placeholder="Select your district" required/>
        </div>

        <div className="auth-field">
          <label htmlFor="register-upazila">Upazila *</label>
          <input id="register-upazila" name="upazila" placeholder="Enter your upazila" required/>
        </div>

        <div className="auth-field">
          <label htmlFor="register-password">Password *</label>
          <div className="auth-password-wrap">
            <input
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="At least 8 characters"
              autoComplete="new-password"
              required
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <div className="auth-field">
          <label htmlFor="register-confirm">Confirm password *</label>
          <input
            id="register-confirm"
            name="confirmPassword"
            type="password"
            placeholder="Enter your password again"
            autoComplete="new-password"
            required
          />
        </div>

        {error && (
          <p className={success ? "auth-message auth-success" : "auth-message"} role="alert">
            {error}
          </p>
        )}

        <button className="auth-submit" type="submit">
          Create account <span>→</span>
        </button>
        <p className="auth-terms">By registering, you agree to provide accurate information and use the platform responsibly.</p>
      </form>

      <p className="auth-switch">
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </>
  );
}
