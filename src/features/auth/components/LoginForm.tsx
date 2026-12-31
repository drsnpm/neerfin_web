
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

import OtpInput from "./OtpInput";
import { authService } from "../services/auth.service";
import type { AuthRole } from "../types/auth.types";

interface LoginFormProps {
  role: AuthRole;
}

export default function LoginForm({ role }: LoginFormProps) {
  const router = useRouter();

  const [mobileNumber, setMobileNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [developmentOtp, setDevelopmentOtp] =
    useState<string | null>(null);

  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const [countdown, setCountdown] = useState(0);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const isAdmin = role === "admin";

  useEffect(() => {
    if (countdown <= 0) return;

    const timer = window.setTimeout(() => {
      setCountdown((previous) => Math.max(0, previous - 1));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [countdown]);

  async function handleSendOtp() {
    if (loading) return;

    setError("");
    setMessage("");

    if (!/^[6-9]\d{9}$/.test(mobileNumber)) {
      setError("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    try {
      setLoading(true);

      const response = await authService.sendOtp(role, {
        mobileNumber,
      });

      setOtpSent(true);
      setOtp("");
      setCountdown(60);
      setDevelopmentOtp(
        process.env.NODE_ENV === "development"
          ? response.developmentOtp ?? null
          : null
      );

      setMessage(response.message || "OTP sent successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to send OTP."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(code: string) {
    if (loading) return;

    setError("");
    setMessage("");

    if (!/^\d{6}$/.test(code)) {
      setError("Enter the complete 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      await authService.verifyOtp(role, {
        mobileNumber,
        otp: code,
      });

      setMessage("Login successful.");

      const destination = isAdmin
        ? "/admin/dashboard"
        : "/shop";

      router.replace(destination);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "OTP verification failed."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleOtpChange(value: string) {
    setOtp(value);
    setError("");
    setMessage("");

    if (/^\d{6}$/.test(value)) {
      void handleVerifyOtp(value);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!otpSent) {
      void handleSendOtp();
    }
  }

  function handleChangeNumber() {
    if (loading) return;

    setOtpSent(false);
    setOtp("");
    setDevelopmentOtp(null);
    setCountdown(0);
    setError("");
    setMessage("");
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">

      <div className="mb-9 text-center">
        <Image
          src="/images/neerfin-logo.png"
          alt="Neerfin"
          width={980}
          height={210}
          className="mx-auto h-16 w-auto"
          priority
        />

        <p className="mt-2 text-sm text-gray-500">
          {isAdmin
            ? "Administrator Portal"
            : "Fresh seafood, delivered fresh."}
        </p>
      </div>

      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          {otpSent ? "Verify your number" : "Welcome"}
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          {otpSent
            ? `Enter the OTP sent to +91 ${mobileNumber}`
            : isAdmin
              ? "Sign in to manage NEERFIN."
              : "Enter your mobile number to continue."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">

        {!otpSent ? (
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Mobile Number
            </label>

            <div className="flex overflow-hidden rounded-lg border border-gray-300 focus-within:border-[#0F766E] focus-within:ring-2 focus-within:ring-teal-50">
              <span className="flex items-center border-r border-gray-200 bg-gray-50 px-4 text-sm font-medium text-gray-600">
                +91
              </span>

              <input
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                value={mobileNumber}
                disabled={loading}
                onChange={(event) => {
                  setMobileNumber(
                    event.target.value.replace(/\D/g, "").slice(0, 10)
                  );
                  setError("");
                }}
                placeholder="10-digit mobile number"
                className="min-w-0 flex-1 px-4 py-3 text-sm outline-none"
              />
            </div>
          </div>
        ) : (
          <div>
            <label className="mb-3 block text-sm font-medium text-gray-700">
              Enter OTP
            </label>

            <OtpInput
              value={otp}
              onChange={handleOtpChange}
              disabled={loading}
            />

            {isAdmin && developmentOtp && (
              <p
                role="status"
                className="mt-4 rounded-lg bg-amber-50 p-3 text-center text-sm text-amber-800"
              >
                Development OTP: <strong>{developmentOtp}</strong>
              </p>
            )}

            <div className="mt-4 flex items-center justify-between text-sm">
              <button
                type="button"
                onClick={handleChangeNumber}
                disabled={loading}
                className="font-medium text-[#0F766E] hover:underline disabled:opacity-50"
              >
                Change number
              </button>

              {countdown > 0 ? (
                <span className="text-gray-500">
                  Resend in {countdown}s
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleSendOtp()}
                  disabled={loading}
                  className="font-semibold text-[#0F766E] hover:underline disabled:opacity-50"
                >
                  Resend OTP
                </button>
              )}
            </div>
          </div>
        )}

        {!otpSent && (
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#0F766E] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Sending OTP..." : "Continue"}
          </button>
        )}

      </form>

      {loading && otpSent && (
        <p role="status" className="mt-5 text-sm text-gray-500">
          Verifying OTP...
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-600"
        >
          {error}
        </p>
      )}

      {message && (
        <p
          role="status"
          className="mt-5 rounded-lg bg-teal-50 p-3 text-sm text-teal-800"
        >
          {message}
        </p>
      )}

    </div>
  );
}
