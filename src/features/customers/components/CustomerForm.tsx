
"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import { Customer, CustomerRequest } from "../types/customer.types";
import {
  isValidIndianMobileNumber,
  normalizeIndianMobileNumber,
} from "../utils/mobile-number";

interface CustomerFormProps {
  initialData?: Customer;
  onSubmit: (data: CustomerRequest) => Promise<void>;
  submitLabel: string;
}

export default function CustomerForm({
  initialData,
  onSubmit,
  submitLabel,
}: CustomerFormProps) {
  const [name, setName] = useState(initialData?.name ?? "");
  const [mobileNumber, setMobileNumber] = useState(
    initialData?.mobileNumber ?? ""
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mobileError, setMobileError] = useState("");

  function handleMobileChange(value: string) {
    // Allow only digits or a leading +.
    if (!/^\+?\d*$/.test(value)) {
      return;
    }

    // Maximum length: +91 followed by 10 digits.
    if (value.length > 13) {
      return;
    }

    // + is allowed only at the beginning.
    if (value.includes("+") && !value.startsWith("+")) {
      return;
    }

    setMobileNumber(value);
    setError("");

    if (!value.trim()) {
      setMobileError("");
      return;
    }

    if (!isValidIndianMobileNumber(value)) {
      setMobileError(
        "Enter a valid 10-digit Indian mobile number, with or without +91."
      );
      return;
    }

    setMobileError("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setMobileError("");

    const trimmedName = name.trim();
    const trimmedMobile = mobileNumber.trim();

    if (!trimmedName) {
      setError("Customer name is required.");
      return;
    }

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      setError("Customer name must be between 2 and 100 characters.");
      return;
    }

    if (!trimmedMobile) {
      setMobileError("Mobile number is required.");
      return;
    }

    if (!isValidIndianMobileNumber(trimmedMobile)) {
      setMobileError(
        "Enter a valid 10-digit Indian mobile number, with or without +91."
      );
      return;
    }

    try {
      setLoading(true);

      // Store/send the canonical 10-digit number to the backend.
      const normalizedMobile =
        normalizeIndianMobileNumber(trimmedMobile);

      await onSubmit({
        name: trimmedName,
        mobileNumber: normalizedMobile,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save customer."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl space-y-5 rounded-lg border bg-white p-6"
    >
      {error && (
        <div
          role="alert"
          className="rounded-md bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Customer Name */}
      <div>
        <label
          htmlFor="customerName"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Customer Name
        </label>

        <input
          id="customerName"
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError("");
          }}
          minLength={2}
          maxLength={100}
          required
          disabled={loading}
          autoComplete="name"
          className="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:bg-gray-100"
          placeholder="Enter customer name"
        />
      </div>

      {/* Mobile Number */}
      <div>
        <label
          htmlFor="mobileNumber"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Mobile Number
        </label>

        <input
          id="mobileNumber"
          type="tel"
          inputMode="tel"
          value={mobileNumber}
          onChange={(e) => handleMobileChange(e.target.value)}
          maxLength={13}
          required
          disabled={loading}
          autoComplete="tel"
          aria-invalid={Boolean(mobileError)}
          aria-describedby="mobileHelp mobileError"
          className={`w-full rounded-md border px-3 py-2 outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-gray-100 ${
            mobileError
              ? "border-red-500 focus:ring-red-500"
              : "focus:ring-blue-500"
          }`}
          placeholder="9876543210 or +919876543210"
        />

        <p
          id="mobileHelp"
          className="mt-1 text-xs text-gray-500"
        >
          Enter 10 digits or +91 followed by 10 digits.
        </p>

        {mobileError && (
          <p
            id="mobileError"
            role="alert"
            className="mt-1 text-sm text-red-600"
          >
            {mobileError}
          </p>
        )}
      </div>

      {/* Submit */}
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={loading || Boolean(mobileError)}
          className="rounded-md bg-emerald-700 px-5 py-2 text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
