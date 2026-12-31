
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense } from "react";

import CategoryForm from "@/features/categories/components/CategoryForm";
import { Category } from "@/features/categories/types/category.types";
import { categoryService } from "@/features/categories/services/category.service";

function EditCategoryContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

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

  async function handleUpdate(data: {
    name: string;
    isActive: boolean;
  }) {
    await categoryService.update(Number(params.id), data);

    router.push("/admin/categories");
    router.refresh();
  }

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
          Update Category
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Update category information.
        </p>
      </div>

      <CategoryForm
        initialData={category}
        onSubmit={handleUpdate}
        submitLabel="Save Changes"
      />

    </div>
  );
}

export default function EditCategoryPage() {
  return (
    <Suspense fallback={<div className="p-6">Loading category...</div>}>
      <EditCategoryContent />
    </Suspense>
  );
}