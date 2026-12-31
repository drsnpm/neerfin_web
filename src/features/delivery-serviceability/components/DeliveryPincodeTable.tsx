"use client";

import { Pencil, Power, MapPin } from "lucide-react";
import type { DeliveryPincode } from "../types/delivery-pincode.types";

type Props = {
  items: DeliveryPincode[];
  loading: boolean;
  onEdit: (item: DeliveryPincode) => void;
  onToggleStatus: (item: DeliveryPincode) => void;
};

export default function DeliveryPincodeTable({
  items,
  loading,
  onEdit,
  onToggleStatus,
}: Props) {
  if (loading) {
    return <div className="p-10 text-center text-sm text-gray-500">Loading PIN codes...</div>;
  }

  if (!items.length) {
    return (
      <div className="flex flex-col items-center px-6 py-14 text-center">
        <MapPin className="mb-3 text-gray-300" size={34} />
        <p className="font-semibold text-gray-700">No PIN codes found</p>
        <p className="mt-1 text-sm text-gray-500">Add a delivery area or change your search filters.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {["PIN code", "Area / locality", "City", "District", "State", "Status", "Actions"].map((heading) => (
              <th key={heading} className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {items.map((item) => (
            <tr key={item.id} className="hover:bg-gray-50/70">
              <td className="whitespace-nowrap px-4 py-3 text-sm font-semibold text-gray-900">{item.postalCode}</td>
              <td className="px-4 py-3 text-sm text-gray-700">{item.areaName}</td>
              <td className="px-4 py-3 text-sm text-gray-700">{item.city}</td>
              <td className="px-4 py-3 text-sm text-gray-700">{item.district}</td>
              <td className="px-4 py-3 text-sm text-gray-700">{item.state}</td>
              <td className="whitespace-nowrap px-4 py-3">
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.isActive ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-600"}`}>
                  {item.isActive ? "Serviceable" : "Unavailable"}
                </span>
              </td>
              <td className="whitespace-nowrap px-4 py-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit(item)}
                    aria-label={`Edit ${item.postalCode}`}
                    title="Edit PIN code"
                    className="rounded-md p-2 text-gray-600 hover:bg-gray-100 hover:text-emerald-700"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleStatus(item)}
                    aria-label={`${item.isActive ? "Deactivate" : "Activate"} ${item.postalCode}`}
                    title={item.isActive ? "Deactivate" : "Activate"}
                    className={`rounded-md p-2 hover:bg-gray-100 ${item.isActive ? "text-amber-700" : "text-emerald-700"}`}
                  >
                    <Power size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
