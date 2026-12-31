"use client";

import { useEffect, useState } from "react";
import type {
  DeliveryPincode,
  DeliveryPincodeInput,
} from "../types/delivery-pincode.types";

type Props = {
  initialValue?: DeliveryPincode | null;
  saving: boolean;
  onCancel: () => void;
  onSubmit: (value: DeliveryPincodeInput) => Promise<void>;
};

const emptyForm: DeliveryPincodeInput = {
  postalCode: "",
  areaName: "",
  city: "",
  district: "",
  state: "",
};

export default function DeliveryPincodeForm({
  initialValue,
  saving,
  onCancel,
  onSubmit,
}: Props) {
  const [form, setForm] = useState<DeliveryPincodeInput>(emptyForm);
  const [error, setError] = useState("");

  useEffect(() => {
    setForm(
      initialValue
        ? {
            postalCode: initialValue.postalCode,
            areaName: initialValue.areaName,
            city: initialValue.city,
            district: initialValue.district,
            state: initialValue.state,
          }
        : emptyForm,
    );
    setError("");
  }, [initialValue]);

  function change(field: keyof DeliveryPincodeInput, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const cleaned = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [key, value.trim()]),
    ) as DeliveryPincodeInput;

    if (!/^[1-9][0-9]{5}$/.test(cleaned.postalCode)) {
      setError("Enter a valid six-digit Indian PIN code.");
      return;
    }
    if (Object.entries(cleaned).some(([key, value]) => key !== "postalCode" && !value)) {
      setError("Please fill in all area and location fields.");
      return;
    }
    if (cleaned.areaName.length > 120) {
      setError("Area name cannot exceed 120 characters.");
      return;
    }
    if ([cleaned.city, cleaned.district, cleaned.state].some((value) => value.length > 100)) {
      setError("City, district and state cannot exceed 100 characters.");
      return;
    }

    try {
      await onSubmit(cleaned);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save PIN code.");
    }
  }

  const fields: {
    key: keyof DeliveryPincodeInput;
    label: string;
    placeholder: string;
    maxLength: number;
  }[] = [
    { key: "postalCode", label: "PIN code", placeholder: "e.g. 800001", maxLength: 6 },
    { key: "areaName", label: "Area / locality", placeholder: "e.g. Fraser Road", maxLength: 120 },
    { key: "city", label: "City", placeholder: "e.g. Patna", maxLength: 100 },
    { key: "district", label: "District", placeholder: "e.g. Patna", maxLength: 100 },
    { key: "state", label: "State", placeholder: "e.g. Bihar", maxLength: 100 },
  ];

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {fields.map((field) => (
          <label key={field.key} className="block">
            <span className="mb-1.5 block text-sm font-medium text-gray-700">
              {field.label}
            </span>
            <input
              value={form[field.key]}
              onChange={(event) => change(field.key, event.target.value)}
              placeholder={field.placeholder}
              maxLength={field.maxLength}
              inputMode={field.key === "postalCode" ? "numeric" : "text"}
              autoComplete="off"
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              required
            />
          </label>
        ))}
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Saving..." : initialValue ? "Save changes" : "Add PIN code"}
        </button>
      </div>
    </form>
  );
}
