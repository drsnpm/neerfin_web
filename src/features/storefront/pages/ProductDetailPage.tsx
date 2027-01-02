"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import ProductImageGallery from "../components/product-detail/ProductImageGallery";
import ProductPurchasePanel from "../components/product-detail/ProductPurchasePanel";
import ProductReviewsSection from "@/features/reviews/components/ProductReviewsSection";
import styles from "../components/product-detail/product-detail.module.css";
import { storefrontApi } from "../services/storefront-api";
import type { Product } from "../types/storefront.types";

interface Props {
  productId: string;
}

interface ProductResult {
  productId: string;
  product?: Product;
  error?: string;
}

export default function ProductDetailPage({ productId }: Props) {
  const [result, setResult] = useState<ProductResult | null>(null);
  const parsedId = Number(productId);
  const validId = Number.isSafeInteger(parsedId) && parsedId > 0;

  useEffect(() => {
    if (!validId) return;

    let active = true;

    storefrontApi
      .getProduct(parsedId)
      .then((product) => {
        if (active) {
          setResult({ productId, product });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setResult({
            productId,
            error:
              error instanceof Error
                ? error.message
                : "Unable to load product.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [productId, parsedId, validId]);

  if (!validId) {
    return <p className="error-message">Invalid product.</p>;
  }

  if (result?.productId !== productId) {
    return <p>Loading product...</p>;
  }

  if (result.error) {
    return <p className="error-message">{result.error}</p>;
  }

  if (!result.product) {
    return <p>Loading product...</p>;
  }

  return (
    <section className={styles.page}>
      <Link href="/" className={styles.backLink}>
        <span aria-hidden="true">←</span>
        Back to products
      </Link>
      <ProductImageGallery product={result.product} />
      <ProductPurchasePanel product={result.product} />
      <ProductReviewsSection productId={result.product.id} />
    </section>
  );
}
