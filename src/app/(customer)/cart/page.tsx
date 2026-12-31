"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import HomePage from "@/features/storefront/pages/HomePage";
import ProductDetailPage from "@/features/storefront/pages/ProductDetailPage";
import CartPage from "@/features/storefront/pages/CartPage";

function CartRouteContent() {
  const searchParams = useSearchParams();
  const requestedProductId = searchParams.get("productId") ?? "";
  const cartSession = searchParams.get("session") ?? "default";
  const productId = /^\d+$/.test(requestedProductId)
    ? requestedProductId
    : null;

  return (
    <>
      {productId ? (
        <ProductDetailPage productId={productId} />
      ) : (
        <HomePage />
      )}
      <CartPage key={cartSession} />
    </>
  );
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <>
          <HomePage />
          <CartPage key="default" />
        </>
      }
    >
      <CartRouteContent />
    </Suspense>
  );
}