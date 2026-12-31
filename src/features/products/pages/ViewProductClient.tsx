"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getProductById } from "../services/product.service";
import ProductDetails from "../components/ProductDetails";
import type { Product } from "../types/product.types";

interface Props {
  id: number;
}

export default function ViewProductClient({ id }: Props) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProduct() {
      try {
        setProduct(await getProductById(id));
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

  return <ProductDetails product={product} />;
}