"use client";

import { useState } from "react";
import Image from "next/image";
import { sendCustomerOtp } from "./auth.service";
import { useCustomer } from "../context/CustomerProvider";
import "./auth.css";

export default function LoginModal() {
  const { modal, closeModal, openOtp } = useCustomer();

  const [mobile, setMobile] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (modal !== "login") return null;

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await sendCustomerOtp(mobile);
      openOtp(mobile, response.developmentOtp);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to send OTP."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="customer-overlay" onMouseDown={closeModal}>
      <section
        className="customer-modal auth-modal"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button
          className="modal-close"
          onClick={closeModal}
          aria-label="Close"
        >
          ×
        </button>

        <Image
          src="/images/neerfin-logo.png"
          alt="Neerfin"
          width={980}
          height={210}
          className="auth-brand"
          priority
        />

        <h2>Welcome to NEERFIN</h2>
        <p>Sign in to continue shopping fresh seafood.</p>

        <form onSubmit={handleSubmit}>
          <label>Mobile number</label>

          <div className="mobile-input">
            <span>+91</span>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder="Enter 10-digit mobile number"
              value={mobile}
              onChange={(e) => {
                setMobile(
                  e.target.value.replace(/\D/g, "").slice(0, 10)
                );
                setError("");
              }}
              autoFocus
            />
          </div>

          {error && <div className="form-error">{error}</div>}

          <button
            className="primary-button"
            type="submit"
            disabled={loading || mobile.length !== 10}
          >
            {loading ? "Sending..." : "Continue"}
          </button>
        </form>

        <small>
          By continuing, you agree to receive a verification OTP.
        </small>
      </section>
    </div>
  );
}