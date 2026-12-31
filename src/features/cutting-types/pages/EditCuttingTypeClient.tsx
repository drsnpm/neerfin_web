
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import CuttingTypeForm from "../components/CuttingTypeForm";
import { cuttingTypeService } from "../services/cutting-type.service";
import {
  CuttingType,
  CuttingTypeFormData,
} from "../types/cutting-type.types";

interface Props {
  id: string;
}

export default function EditCuttingTypeClient({ id }: Props) {
  const router = useRouter();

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

  async function handleUpdate(data: CuttingTypeFormData) {
    const numericId = Number(id);

    await cuttingTypeService.update(numericId, data);

    router.push("/admin/cutting-types");
    router.refresh();
  }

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
          Update Cutting Type
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Update cutting type information.
        </p>
      </div>

      <CuttingTypeForm
        initialData={cuttingType}
        onSubmit={handleUpdate}
        submitLabel="Save Changes"
      />
    </div>
  );
}
