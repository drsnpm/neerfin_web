
"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";

import CuttingTypeForm from "../components/CuttingTypeForm";
import { cuttingTypeService } from "../services/cutting-type.service";
import { CuttingTypeFormData } from "../types/cutting-type.types";

export default function CreateCuttingTypeClient() {
  const router = useRouter();

  async function handleCreate(data: CuttingTypeFormData) {
    await cuttingTypeService.create(data);

    router.push("/admin/cutting-types");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/cutting-types"
          className="text-sm font-medium text-emerald-700 hover:underline"
        >
          ← Back to Cutting Types
        </Link>

        <h1 className="mt-4 text-2xl font-bold text-[#064E3B]">
          Add Cutting Type
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Create a new fish cutting type.
        </p>
      </div>

      <CuttingTypeForm
        onSubmit={handleCreate}
        submitLabel="Create Cutting Type"
      />
    </div>
  );
}
