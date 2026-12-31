"use client";

import { useState } from "react";
import {
  updateProductStatus,
  updateProductAvailability,
} from "../services/product.service";

interface Props {
  productId: number;
  isActive: boolean;
  isAvailable: boolean;
  onUpdated: () => void;
}

export default function ProductStatus({
  productId,
  isActive,
  isAvailable,
  onUpdated,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleStatusChange(value: boolean) {
    setLoading(true);
    setError("");

    try {
      await updateProductStatus(productId, {
        isActive: value,
      });

      onUpdated();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update status."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleAvailabilityChange(value: boolean) {
    setLoading(true);
    setError("");

    try {
      await updateProductAvailability(productId, {
        isAvailable: value,
      });

      onUpdated();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update availability."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={isActive}
          disabled={loading}
          onChange={(e) => handleStatusChange(e.target.checked)}
          className="h-4 w-4 accent-emerald-600"
        />
        <span>Active</span>
      </label>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={isAvailable}
          disabled={loading || !isActive}
          onChange={(e) =>
            handleAvailabilityChange(e.target.checked)
          }
          className="h-4 w-4 accent-emerald-600"
        />
        <span>Available</span>
      </label>

      {loading && (
        <span className="text-xs text-gray-500">Updating...</span>
      )}

      {error && (
        <span className="text-xs text-red-600">{error}</span>
      )}
    </div>
  );
}