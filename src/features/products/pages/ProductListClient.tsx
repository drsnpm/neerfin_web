"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { SELLING_TYPE_OPTIONS } from "@/lib/selling-type";
import ProductTable from "../components/ProductTable";
import { getProducts } from "../services/product.service";
import type {
  Product,
  ProductCategoryOption,
  ProductPageResponse,
  SellingType,
} from "../types/product.types";

function extractItems<T>(
  data: unknown,
  keys: string[]
): T[] {
  if (Array.isArray(data)) return data;

  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;

    for (const key of keys) {
      if (Array.isArray(record[key])) {
        return record[key] as T[];
      }
    }
  }

  return [];
}

export default function ProductListClient() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<
    ProductCategoryOption[]
  >([]);

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sellingType, setSellingType] = useState("");
  const [isActive, setIsActive] = useState("");
  const [isAvailable, setIsAvailable] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response: ProductPageResponse = await getProducts({
        page,
        size: 10,
        search,
        categoryId: categoryId
          ? Number(categoryId)
          : undefined,
        sellingType: sellingType
          ? (sellingType as SellingType)
          : undefined,
        isActive:
          isActive === "" ? undefined : isActive === "true",
        isAvailable:
          isAvailable === ""
            ? undefined
            : isAvailable === "true",
      });

      setProducts(response.products);
      setTotalPages(response.totalPages);
      setTotalElements(response.totalElements);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load products."
      );
    } finally {
      setLoading(false);
    }
  }, [
    page,
    search,
    categoryId,
    sellingType,
    isActive,
    isAvailable,
  ]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    async function loadCategories() {
      try {
        const response = await fetch(
          "/api/admin/categories?page=0&size=100",
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error("Unable to load categories.");
        }

        const data: unknown = await response.json();

        setCategories(
          extractItems<ProductCategoryOption>(
            data,
            ["categories", "content", "items"]
          )
        );
      } catch {
        setCategories([]);
      }
    }

    loadCategories();
  }, []);

  function resetFilters() {
    setSearch("");
    setCategoryId("");
    setSellingType("");
    setIsActive("");
    setIsAvailable("");
    setPage(0);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Products
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your seafood products and their availability.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="rounded-lg bg-emerald-600 px-5 py-2.5 text-center text-sm font-semibold text-white hover:bg-emerald-700"
        >
          + Add Product
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <input
          type="search"
          placeholder="Search products..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
        />

        <select
          value={categoryId}
          onChange={(e) => {
            setCategoryId(e.target.value);
            setPage(0);
          }}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        <select
          value={sellingType}
          onChange={(e) => {
            setSellingType(e.target.value);
            setPage(0);
          }}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">All Selling Types</option>
          {SELLING_TYPE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <select
          value={isActive}
          onChange={(e) => {
            setIsActive(e.target.value);
            setPage(0);
          }}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>

        <select
          value={isAvailable}
          onChange={(e) => {
            setIsAvailable(e.target.value);
            setPage(0);
          }}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">All Availability</option>
          <option value="true">Available</option>
          <option value="false">Unavailable</option>
        </select>

        <button
          type="button"
          onClick={resetFilters}
          className="text-left text-sm font-medium text-emerald-700 hover:underline sm:col-span-2 lg:col-span-5"
        >
          Reset filters
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button
            onClick={loadProducts}
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          {totalElements} products
        </p>

        {loading && (
          <p className="text-sm text-gray-500">Loading...</p>
        )}
      </div>

      {!loading && (
        <ProductTable
          products={products}
          onRefresh={loadProducts}
        />
      )}

      {loading && (
        <div className="rounded-xl border border-gray-200 bg-white py-16 text-center text-sm text-gray-500">
          Loading products...
        </div>
      )}

      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={page <= 0 || loading}
          onClick={() => setPage((current) => current - 1)}
          className="rounded-lg border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>

        <span className="text-sm text-gray-600">
          Page {totalPages === 0 ? 0 : page + 1} of {totalPages}
        </span>

        <button
          type="button"
          disabled={loading || page + 1 >= totalPages}
          onClick={() => setPage((current) => current + 1)}
          className="rounded-lg border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}