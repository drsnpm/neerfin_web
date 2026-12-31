
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus, Search } from "lucide-react";

import CategoryTable from "@/features/categories/components/CategoryTable";
import { Category, CategoryPage } from "@/features/categories/types/category.types";
import { categoryService } from "@/features/categories/services/category.service";

const PAGE_SIZE = 10;

export default function CategoriesPage() {
  const [data, setData] = useState<CategoryPage>({
    categories: [],
    page: 0,
    size: PAGE_SIZE,
    totalElements: 0,
    totalPages: 0,
    last: true,
  });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCategories = useCallback(
    () => categoryService.getPage(page, PAGE_SIZE, search),
    [page, search]
  );

  useEffect(() => {
    let cancelled = false;

    fetchCategories()
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setError("");
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Unable to load categories.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [fetchCategories, reloadKey]);

  async function handleDelete(category: Category) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      await categoryService.delete(category.id);
      if (data.categories.length === 1 && page > 0) {
        setLoading(true);
        setPage((current) => current - 1);
      } else {
        setLoading(true);
        setReloadKey((current) => current + 1);
      }
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Unable to delete category"
      );
    }
  }

  const from = data.totalElements === 0 ? 0 : page * PAGE_SIZE + 1;
  const to = Math.min((page + 1) * PAGE_SIZE, data.totalElements);

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-2xl font-bold text-[#064E3B]">
          Category Management
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Manage your fish categories.
        </p>
      </div>

      <div className="flex flex-col justify-between gap-4 sm:flex-row">

        <div className="relative w-full sm:max-w-md">
          <Search
            size={19}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search categories..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
              setLoading(true);
              setError("");
            }}
            className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-600"
          />
        </div>

        <Link
          href="/admin/categories/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          <Plus size={18} />
          Add Category
        </Link>

      </div>

      <div className="flex flex-wrap gap-3">
        <div className="rounded-lg border border-gray-200 bg-white px-5 py-3">
          <p className="text-xs text-gray-500">Total Categories</p>
          <p className="mt-1 text-xl font-bold text-gray-800">
            {data.totalElements}
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white px-5 py-3">
          <p className="text-xs text-gray-500">Available on this page</p>
          <p className="mt-1 text-xl font-bold text-emerald-700">
            {data.categories.filter((c) => c.isActive).length}
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white px-5 py-3">
          <p className="text-xs text-gray-500">Unavailable on this page</p>
          <p className="mt-1 text-xl font-bold text-gray-600">
            {data.categories.filter((c) => !c.isActive).length}
          </p>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError("");
              setReloadKey((current) => current + 1);
            }}
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="rounded-xl bg-white p-10 text-center text-gray-500">
          Loading categories...
        </div>
      ) : (
        <CategoryTable
          categories={data.categories}
          onDelete={handleDelete}
        />
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-gray-500">Showing {from}–{to} of {data.totalElements}</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError("");
              setPage((current) => Math.max(0, current - 1));
            }}
            disabled={page <= 0 || loading}
            className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={16} /> Previous
          </button>
          <span className="text-sm text-gray-600">
            Page {data.totalPages === 0 ? 0 : page + 1} of {data.totalPages}
          </span>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError("");
              setPage((current) => current + 1);
            }}
            disabled={loading || data.last}
            className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
