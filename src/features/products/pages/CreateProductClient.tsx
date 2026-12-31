"use client";

import Link from "next/link";
import ProductForm from "../components/ProductForm";

export default function CreateProductClient() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="text-sm font-medium text-emerald-700 hover:underline"
        >
          ← Back to Products
        </Link>

        <h1 className="mt-3 text-2xl font-bold text-gray-900">
          Add Product
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Add a new seafood product to your catalogue.
        </p>
      </div>

      <ProductForm />
    </div>
  );
}