
import type { CuttingType } from "../types/cutting-type.types";

interface Props {
  cuttingType: CuttingType;
}

export default function CuttingTypeDetails({
  cuttingType,
}: Props) {
  return (
    <div className="max-w-3xl space-y-5 rounded-xl border border-gray-200 bg-white p-6">
      <div>
        <p className="text-sm text-gray-500">ID</p>
        <p className="font-medium">{cuttingType.id}</p>
      </div>

      <div>
        <p className="text-sm text-gray-500">Name</p>
        <p className="font-medium">{cuttingType.name}</p>
      </div>

      <div>
        <p className="text-sm text-gray-500">Status</p>

        <span
          className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${
            cuttingType.isActive
              ? "bg-emerald-100 text-emerald-700"
              : "bg-gray-100 text-gray-700"
          }`}
        >
          {cuttingType.isActive ? "Active" : "Inactive"}
        </span>
      </div>

      <div>
        <p className="text-sm text-gray-500">Created At</p>
        <p className="text-sm">
          {cuttingType.createdAt || "-"}
        </p>
      </div>

      <div>
        <p className="text-sm text-gray-500">Updated At</p>
        <p className="text-sm">
          {cuttingType.updatedAt || "-"}
        </p>
      </div>
    </div>
  );
}
