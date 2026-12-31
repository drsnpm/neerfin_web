
"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";

import CategoryForm from "@/features/categories/components/CategoryForm";
import { categoryService } from "@/features/categories/services/category.service";

export default function AddCategoryPage() {
  const router = useRouter();

  async function handleCreate(data: {
    name: string;
    isActive: boolean;
  }) {
    await categoryService.create(data);

    router.push("/admin/categories");
    router.refresh();
  }

  return (
    <div className="space-y-6">

      <div>
        <Link
          href="/admin/categories"
          className="text-sm font-medium text-emerald-700 hover:underline"
        >
          ← Back to Categories
        </Link>

        <h1 className="mt-4 text-2xl font-bold text-[#064E3B]">
          Add Category
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Create a new fish category.
        </p>
      </div>

      <CategoryForm
        onSubmit={handleCreate}
        submitLabel="Create Category"
      />

    </div>
  );
}
