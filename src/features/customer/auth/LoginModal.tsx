"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { sendCustomerOtp } from "./auth.service";
import { useCustomer } from "../context/CustomerProvider";
import "./auth.css";

export default function LoginModal() {
  const {
    modal,
    closeModal,
    openOtp,
    mobileNumber,
    setMobileNumber,
  } = useCustomer();

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (modal !== "login") return;

    const overlay = overlayRef.current;
    if (!overlay) return;

    const viewport = window.visualViewport;
    const updateViewportSize = () => {
      overlay.style.setProperty(
        "--auth-viewport-height",
        `${viewport?.height ?? window.innerHeight}px`
      );
      overlay.style.setProperty(
        "--auth-viewport-top",
        `${viewport?.offsetTop ?? 0}px`
      );
    };

    updateViewportSize();
    viewport?.addEventListener("resize", updateViewportSize);
    viewport?.addEventListener("scroll", updateViewportSize);
    window.addEventListener("resize", updateViewportSize);

    return () => {
      viewport?.removeEventListener("resize", updateViewportSize);
      viewport?.removeEventListener("scroll", updateViewportSize);
      window.removeEventListener("resize", updateViewportSize);
    };
  }, [modal]);

  if (modal !== "login") return null;

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!/^[6-9]\d{9}$/.test(mobileNumber)) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await sendCustomerOtp(mobileNumber);
      openOtp(mobileNumber, response.developmentOtp);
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
    <div
      ref={overlayRef}
      className="customer-overlay login-overlay"
      onMouseDown={closeModal}
    >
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

        <form onSubmit={handleSubmit}>
          <div className="mobile-input">
            <span>+91</span>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              aria-label="Mobile number"
              placeholder="Enter mobile number"
              value={mobileNumber}
              onChange={(e) => {
                setMobileNumber(
                  e.target.value.replace(/\D/g, "").slice(0, 10)
                );
                setError("");
              }}
            />
          </div>

          {error && <div className="form-error">{error}</div>}

          <button
            className="primary-button"
            type="submit"
            disabled={loading || mobileNumber.length !== 10}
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