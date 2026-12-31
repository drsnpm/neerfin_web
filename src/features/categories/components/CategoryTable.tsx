
"use client";

import Link from "next/link";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { Category } from "../types/category.types";
import CategoryStatus from "./CategoryStatus";

interface CategoryTableProps {
  categories: Category[];
  onDelete: (category: Category) => void;
}

export default function CategoryTable({
  categories,
  onDelete,
}: CategoryTableProps) {
  if (categories.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
        <p className="font-medium text-gray-700">
          No categories found
        </p>
        <p className="mt-1 text-sm text-gray-500">
          Add a new category or change your search.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="px-6 py-4 font-semibold">ID</th>
              <th className="px-6 py-4 font-semibold">Category Name</th>
              <th className="px-6 py-4 font-semibold">Availability</th>
              <th className="px-6 py-4 font-semibold">Created At</th>
              <th className="px-6 py-4 text-center font-semibold">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {categories.map((category) => (
              <tr
                key={category.id}
                className="hover:bg-gray-50"
              >
                <td className="px-6 py-4 text-gray-500">
                  #{category.id}
                </td>

                <td className="px-6 py-4 font-medium text-gray-800">
                  {category.name}
                </td>

                <td className="px-6 py-4">
                  <CategoryStatus
                    isActive={category.isActive}
                  />
                </td>

                <td className="px-6 py-4 text-gray-500">
                  {new Date(category.createdAt).toLocaleDateString()}
                </td>

                <td className="px-6 py-4">
                  <div className="flex items-center justify-center gap-3">
                    <Link
                      href={`/admin/categories/${category.id}`}
                      title="View category"
                      className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                    >
                      <Eye size={18} />
                    </Link>

                    <Link
                      href={`/admin/categories/${category.id}/edit`}
                      title="Edit category"
                      className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50"
                    >
                      <Pencil size={18} />
                    </Link>

                    <button
                      type="button"
                      title="Delete category"
                      onClick={() => onDelete(category)}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
