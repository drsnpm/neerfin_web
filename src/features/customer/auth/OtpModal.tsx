"use client";

import { useRef, useState } from "react";
import Image from "next/image";

import { verifyCustomerOtp } from "./auth.service";
import { useCustomer } from "../context/CustomerProvider";
import "./auth.css";

export default function OtpModal() {
  const {
    modal,
    closeModal,
    mobileNumber,
    developmentOtp,
    loginSuccess,
    openModal,
  } = useCustomer();

  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  if (modal !== "otp") return null;

  function updateDigit(value: string, index: number) {
    const digit = value.replace(/\D/g, "").slice(-1);

    const updated = [...otp];
    updated[index] = digit;
    setOtp(updated);
    setError("");

    if (updated.join("").length === 6) {
      void handleVerify(updated.join(""));
    }

    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handlePaste(
    event: React.ClipboardEvent<HTMLInputElement>
  ) {
    event.preventDefault();

    const digits = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    const updated = Array(6).fill("");

    digits.split("").forEach((digit, index) => {
      updated[index] = digit;
    });

    setOtp(updated);
    setError("");

    if (digits.length === 6) {
      void handleVerify(digits);
    }

    inputRefs.current[Math.min(digits.length, 5)]?.focus();
  }

  async function handleVerify(code: string) {
    if (code.length !== 6) {
      setError("Enter the complete 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const result = await verifyCustomerOtp(
        mobileNumber,
        code
      );

      await loginSuccess(result.customer);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Invalid OTP."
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

        <h2>Verify your mobile number</h2>

        <p>
          Enter the OTP sent to +91{" "}
          {mobileNumber.replace(/\D/g, "").slice(-10)}
        </p>

        {developmentOtp && (
          <p role="status" className="development-otp">
            Testing OTP: <strong>{developmentOtp}</strong>
          </p>
        )}

        <div className="otp-inputs">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(element) => {
                inputRefs.current[index] = element;
              }}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              maxLength={1}
              value={digit}
              disabled={loading}
              onChange={(e) =>
                updateDigit(e.target.value, index)
              }
              onKeyDown={(e) => {
                if (
                  e.key === "Backspace" &&
                  !otp[index] &&
                  index > 0
                ) {
                  inputRefs.current[index - 1]?.focus();
                }
              }}
              onPaste={handlePaste}
            />
          ))}
        </div>

        {error && <div className="form-error">{error}</div>}

        {loading && (
          <div className="otp-verifying" role="status" aria-live="polite">
            <span className="otp-spinner" aria-hidden="true" />
            <span>Verifying your code...</span>
          </div>
        )}

        <button
          className="text-button"
          onClick={() => openModal("login")}
        >
          Change mobile number
        </button>
      </section>
    </div>
  );
}