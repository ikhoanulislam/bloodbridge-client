"use client";

import Link from "next/link";
import { useState } from "react";

import { LocationFields } from "./location-fields";
import { AvatarUpload } from "./avatar-upload";

import { signUp } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api-client";
import { uploadAvatar } from "@/components/dashboard/avatar-client";

import locations from "@/data/bangladesh-locations.json";

const bloodGroups = [
  "A+", "A-", "B+", "B-",
  "AB+", "AB-", "O+", "O-"
];

export function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading || success) return;

    setError("");
    setSuccess(false);

    const form = new FormData(event.currentTarget);

    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "")
      .trim()
      .toLowerCase();

    const bloodGroup = String(form.get("bloodGroup") || "");
    const division = String(form.get("division") || "");
    const district = String(form.get("district") || "");
    const upazila = String(form.get("upazila") || "");

    const password = String(form.get("password") || "");
    const confirmPassword = String(
      form.get("confirmPassword") || ""
    );

    const avatar = form.get("avatar");

    // Required fields validation
    if (!name || !email || !password || !confirmPassword) {
      setError("Please complete all required fields.");
      return;
    }

    // Email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    // Blood group validation
    if (!bloodGroups.includes(bloodGroup)) {
      setError("Please select your blood group.");
      return;
    }

    // Location validation
    const validDivision = locations.data.find(
      (item) => item.id === division
    );

    const validDistrict = validDivision?.district.find(
      (item) => item.id === district
    );

    const validUpazila = validDistrict?.upazila.find(
      (item) => item.id === upazila
    );

    if (!validDivision || !validDistrict || !validUpazila) {
      setError("Please select a valid division, district and upazila.");
      return;
    }

    // Password validation
    if (password.length < 8 || password.length > 128) {
      setError("Password must contain 8 to 128 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    // Avatar validation
    if (avatar instanceof File && avatar.size > 0) {
      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
      ];

      if (
        !allowedTypes.includes(avatar.type) ||
        avatar.size > 5 * 1024 * 1024
      ) {
        setError(
          "Choose a JPG, PNG or WebP photo up to 5 MB."
        );
        return;
      }

      if (
        !window.confirm(
          "Your profile photo will be hosted on ImgBB and accessible to anyone with its image URL. Continue?"
        )
      ) {
        return;
      }
    }

    setLoading(true);

    try {
      const { data, error: authError } = await signUp.email({
        name,
        email,
        password,
        bloodGroup,
        division: validDivision.name.en,
        district: validDistrict.name.en,
        upazila: validUpazila.name.en,
      });

      if (authError) {
        setError(
          authError.message || "Unable to create your account."
        );
        return;
      }

      if (!data?.user) {
        setError("Account creation could not be confirmed.");
        return;
      }

      setSuccess(true);

      // Upload profile photo after account creation
      if (avatar instanceof File && avatar.size > 0) {
        try {
          const session = await apiRequest<{
            success: boolean;
            user: { id: string };
          }>("/api/me");

          if (session.user.id !== data.user.id) {
            throw new Error("Account session mismatch.");
          }

          await uploadAvatar(avatar);

          setError(
            "Account created and profile photo uploaded successfully!"
          );
        } catch {
          setError(
            "Account created successfully, but photo upload failed. You can upload it later from My profile."
          );
        }
      } else {
        setError(
          "Account created successfully. Welcome to BloodBridge!"
        );
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="auth-heading">
        <span className="auth-eyebrow">
          BECOME A LIFE SAVER
        </span>

        <h2>Create your account</h2>

        <p>Join a community where every donation matters.</p>
      </div>

      <form
        className="auth-form register-form"
        onSubmit={handleSubmit}
        noValidate
        aria-busy={loading}
      >
        <AvatarUpload />

        <div className="auth-field">
          <label htmlFor="register-name">
            Full name *
          </label>

          <input
            id="register-name"
            name="name"
            placeholder="Your full name"
            autoComplete="name"
            required
          />
        </div>

        <div className="auth-field">
          <label htmlFor="register-email">
            Email address *
          </label>

          <input
            id="register-email"
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </div>

        <div className="auth-field">
          <label htmlFor="register-blood">
            Blood group *
          </label>

          <select
            id="register-blood"
            name="bloodGroup"
            defaultValue=""
            required
          >
            <option value="" disabled>
              Select blood group
            </option>

            {bloodGroups.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </div>

        <LocationFields />

        <div className="auth-field">
          <label htmlFor="register-password">
            Password *
          </label>

          <div className="auth-password-wrap">
            <input
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="At least 8 characters"
              autoComplete="new-password"
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <div className="auth-field">
          <label htmlFor="register-confirm">
            Confirm password *
          </label>

          <input
            id="register-confirm"
            name="confirmPassword"
            type={showPassword ? "text" : "password"}
            placeholder="Confirm your password"
            autoComplete="new-password"
            required
          />
        </div>

        {error && (
          <p
            className={
              success
                ? "auth-message auth-success"
                : "auth-message"
            }
            role={success ? "status" : "alert"}
          >
            {error}
          </p>
        )}

        {success && !loading ? (
          <Link
            href="/dashboard"
            className="auth-submit"
          >
            Go to dashboard <span>→</span>
          </Link>
        ) : (
          <button
            className="auth-submit"
            type="submit"
            disabled={loading || success}
          >
            {loading
              ? "Creating account..."
              : "Create account"}

            <span>→</span>
          </button>
        )}

        <p className="auth-terms">
          By registering, you agree to provide accurate
          information and use the platform responsibly.
        </p>
      </form>

      <p className="auth-switch">
        Already have an account?{" "}
        <Link href="/login">Sign in</Link>
      </p>
    </>
  );
}