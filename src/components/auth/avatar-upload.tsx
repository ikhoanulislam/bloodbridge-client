"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const MAX_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export function AvatarUpload() {
  const inputRef = useRef<HTMLInputElement>(null);

  const [preview, setPreview] = useState("");
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function removeImage() {
    setPreview("");
    setFileName("");
    setError("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  function handleImageChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      removeImage();
      setError("Please select a JPG, PNG or WebP image.");
      return;
    }

    if (file.size > MAX_SIZE) {
      removeImage();
      setError("Image size must not exceed 5 MB.");
      return;
    }

    setError("");
    setFileName(file.name);
    setPreview(URL.createObjectURL(file));
  }

  return (
    <div className="avatar-upload-field">
      <label htmlFor="register-avatar">
        Profile picture
      </label>

      <div className="avatar-upload-box">
        <div className="avatar-preview">
          {preview ? (
            <Image
              src={preview}
              alt="Selected profile picture"
              width={80}
              height={80}
              unoptimized
            />
          ) : (
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
            </svg>
          )}
        </div>

        <div className="avatar-upload-content">
          <strong>Upload your photo</strong>
          <p>JPG, PNG or WebP. Maximum 5 MB.</p>

          {fileName && (
            <span className="avatar-file-name">
              {fileName}
            </span>
          )}

          <div className="avatar-actions">
            <button
              type="button"
              className="avatar-choose"
              onClick={() => inputRef.current?.click()}
            >
              {preview ? "Change photo" : "Choose photo"}
            </button>

            {preview && (
              <button
                type="button"
                className="avatar-remove"
                onClick={removeImage}
              >
                Remove
              </button>
            )}
          </div>
        </div>
      </div>

      <input
        ref={inputRef}
        id="register-avatar"
        name="avatar"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleImageChange}
        hidden
      />

      {error && (
        <p className="auth-message" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
