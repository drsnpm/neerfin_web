
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import CuttingTypeStatus from "../components/CuttingTypeStatus";
import { cuttingTypeService } from "../services/cutting-type.service";
import { CuttingType } from "../types/cutting-type.types";

interface Props {
  id: string;
}

export default function ViewCuttingTypeClient({ id }: Props) {
  const [cuttingType, setCuttingType] = useState<CuttingType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const numericId = Number(id);

      if (!Number.isSafeInteger(numericId) || numericId <= 0) {
        setError("Invalid cutting type ID.");
        setLoading(false);
        return;
      }

      try {
        const data = await cuttingTypeService.getById(numericId);

        if (!cancelled) {
          setCuttingType(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load cutting type"
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return <p className="text-gray-500">Loading cutting type...</p>;
  }

  if (error || !cuttingType) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
        {error || "Cutting type not found."}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/cutting-types"
          className="text-sm text-emerald-700 hover:underline"
        >
          ← Back to Cutting Types
        </Link>

        <h1 className="mt-4 text-2xl font-bold text-[#064E3B]">
          Cutting Type Details
        </h1>
      </div>

      <div className="max-w-2xl space-y-5 rounded-xl border border-gray-200 bg-white p-6">
        <div>
          <p className="text-sm text-gray-500">Cutting Type ID</p>
          <p className="mt-1 font-semibold text-gray-800">
            #{cuttingType.id}
          </p>
        </div>

        <div>
          <p className="text-sm text-gray-500">Cutting Type Name</p>
          <p className="mt-1 text-lg font-semibold text-gray-800">
            {cuttingType.name}
          </p>
        </div>

        <div>
          <p className="mb-2 text-sm text-gray-500">Availability</p>
          <CuttingTypeStatus isActive={cuttingType.isActive} />
        </div>

        <div>
          <p className="text-sm text-gray-500">Created At</p>
          <p className="mt-1 text-gray-800">
            {new Date(cuttingType.createdAt).toLocaleString()}
          </p>
        </div>

        <div>
          <p className="text-sm text-gray-500">Last Updated</p>
          <p className="mt-1 text-gray-800">
            {new Date(cuttingType.updatedAt).toLocaleString()}
          </p>
        </div>

        <Link
          href={`/admin/cutting-types/${cuttingType.id}/edit`}
          className="inline-flex rounded-lg bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          Update Cutting Type
        </Link>
      </div>
    </div>
  );
}
