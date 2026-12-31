"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProductForm from "../components/ProductForm";
import { getProductById } from "../services/product.service";
import type { Product } from "../types/product.types";

interface Props {
  id: number;
}

export default function EditProductClient({ id }: Props) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProduct() {
      try {
        const result = await getProductById(id);
        setProduct(result);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load product."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProduct();
  }, [id]);

  if (loading) {
    return <p className="py-12 text-center text-gray-500">Loading product...</p>;
  }

  if (error || !product) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error || "Product not found."}
        <Link
          href="/admin/products"
          className="ml-2 font-semibold underline"
        >
          Back to products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <Link
          href={`/admin/products/${id}`}
          className="text-sm font-medium text-emerald-700 hover:underline"
        >
          ← Back to Product
        </Link>

        <h1 className="mt-3 text-2xl font-bold text-gray-900">
          Edit Product
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Update product information, images, and cutting options.
        </p>
      </div>

      <ProductForm product={product} />
    </div>
  );
}