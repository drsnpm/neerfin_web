
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense } from "react";

import { Category } from "@/features/categories/types/category.types";
import { categoryService } from "@/features/categories/services/category.service";
import CategoryStatus from "@/features/categories/components/CategoryStatus";

function ViewCategoryContent() {
  const params = useParams<{ id: string }>();
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = Number(params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      setLoading(false);
      return;
    }

    categoryService.getById(id).then(setCategory).finally(() => {
      setLoading(false);
    });
  }, [params.id]);

  if (loading) {
    return <p className="text-gray-500">Loading category...</p>;
  }

  if (!category) {
    return <p className="text-red-600">Category not found.</p>;
  }

  return (
    <div className="space-y-6">

      <div>
        <Link
          href="/admin/categories"
          className="text-sm text-emerald-700 hover:underline"
        >
          ← Back to Categories
        </Link>

        <h1 className="mt-4 text-2xl font-bold text-[#064E3B]">
          Category Details
        </h1>
      </div>

      <div className="max-w-2xl space-y-5 rounded-xl border border-gray-200 bg-white p-6">

        <div>
          <p className="text-sm text-gray-500">Category ID</p>
          <p className="mt-1 font-semibold text-gray-800">
            #{category.id}
          </p>
        </div>

        <div>
          <p className="text-sm text-gray-500">Category Name</p>
          <p className="mt-1 text-lg font-semibold text-gray-800">
            {category.name}
          </p>
        </div>

        <div>
          <p className="mb-2 text-sm text-gray-500">Availability</p>
          <CategoryStatus isActive={category.isActive} />
        </div>

        <div>
          <p className="text-sm text-gray-500">Created At</p>
          <p className="mt-1 text-gray-800">
            {new Date(category.createdAt).toLocaleString()}
          </p>
        </div>

        <div>
          <p className="text-sm text-gray-500">Last Updated</p>
          <p className="mt-1 text-gray-800">
            {new Date(category.updatedAt).toLocaleString()}
          </p>
        </div>

        <Link
          href={`/admin/categories/${category.id}/edit`}
          className="inline-flex rounded-lg bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          Update Category
        </Link>

      </div>
    </div>
  );
}

export default function ViewCategoryPage() {
  return (
    <Suspense fallback={<div className="p-6">Loading category...</div>}>
      <ViewCategoryContent />
    </Suspense>
  );
}
