
"use client";

import { useState } from "react";
import {
  CuttingType,
  CuttingTypeFormData,
} from "../types/cutting-type.types";

interface CuttingTypeFormProps {
  initialData?: CuttingType;
  onSubmit: (data: CuttingTypeFormData) => Promise<void>;
  submitLabel: string;
}

export default function CuttingTypeForm({
  initialData,
  onSubmit,
  submitLabel,
}: CuttingTypeFormProps) {
  const [name, setName] = useState(initialData?.name ?? "");
  const [isActive, setIsActive] = useState(
    initialData?.isActive ?? true
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");

    const trimmedName = name.trim();

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      setError("Cutting type name must be between 2 and 100 characters.");
      return;
    }

    setLoading(true);

    try {
      await onSubmit({
        name: trimmedName,
        isActive,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl space-y-6 rounded-xl border border-gray-200 bg-white p-6"
    >
      <div>
        <label className="mb-2 block text-sm font-semibold text-gray-700">
          Cutting Type Name
        </label>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter cutting type name"
          required
          minLength={2}
          maxLength={100}
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
        />
      </div>

      <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
        <div>
          <p className="text-sm font-semibold text-gray-800">
            Cutting Type Availability
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Choose whether this cutting type is available.
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-label="Cutting type availability"
          aria-checked={isActive}
          onClick={() => setIsActive((previous) => !previous)}
          className={`relative h-6 w-11 rounded-full transition ${
            isActive ? "bg-emerald-600" : "bg-gray-300"
          }`}
        >
          <span
            className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
              isActive ? "left-6" : "left-1"
            }`}
          />
        </button>
      </div>

      <p className="text-sm text-gray-600">
        Status:{" "}
        <span className="font-semibold">
          {isActive ? "Available" : "Unavailable"}
        </span>
      </p>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading || name.trim().length < 2}
        className="rounded-lg bg-emerald-700 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
