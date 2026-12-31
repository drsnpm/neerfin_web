"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { parseSellingType } from "@/lib/selling-type";
import { storefrontApi } from "../services/storefront-api";
import type {
  Product,
  ProductCategory,
} from "../types/storefront.types";
import ProductGrid from "../components/ProductGrid";
import SellingTypeFilter from "../components/SellingTypeFilter";

function ProductListing() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const search = searchParams.get("q")?.trim() ?? "";
  const categoryParam = searchParams.get("categoryId");
  const categoryId =
    categoryParam && /^\d+$/.test(categoryParam)
      ? Number(categoryParam)
      : undefined;
  const sellingType = parseSellingType(searchParams.get("sellingType"));
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    storefrontApi
      .getAvailableCategories()
      .then((result) => {
        if (active) {
          setCategories(result);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setCategoriesError(
            err instanceof Error
              ? err.message
              : "Unable to load categories."
          );
        }
      })
      .finally(() => {
        if (active) {
          setCategoriesLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const result = await storefrontApi.getProducts(
          search,
          0,
          categoryId,
          sellingType
        );
        setProducts(result.products ?? []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load products."
        );
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [search, categoryId, sellingType]);

  function selectCategory(nextCategoryId?: number) {
    const params = new URLSearchParams(searchParams.toString());

    if (nextCategoryId === undefined) {
      params.delete("categoryId");
    } else {
      params.set("categoryId", String(nextCategoryId));
    }

    const query = params.toString();
    router.push(query ? `/?${query}` : "/", { scroll: false });
  }

  return (
    <>
      <div className="storefront-categories">
        <div className="storefront-category-toolbar">
          <nav aria-label="Product categories">
            <button
              type="button"
              className={!categoryId ? "selected" : ""}
              aria-pressed={!categoryId}
              onClick={() => selectCategory()}
            >
              All
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                className={categoryId === category.id ? "selected" : ""}
                aria-pressed={categoryId === category.id}
                onClick={() => selectCategory(category.id)}
              >
                {category.name}
              </button>
            ))}
          </nav>
          <Suspense
            fallback={
              <div className="selling-type-filter selling-type-filter-loading" />
            }
          >
            <SellingTypeFilter />
          </Suspense>
        </div>
      </div>

      {categoriesLoading ? (
        <p>Loading categories...</p>
      ) : categoriesError ? (
        <p className="error-message">{categoriesError}</p>
      ) : null}

      {loading ? (
        <p>Loading products...</p>
      ) : error ? (
        <p className="error-message">{error}</p>
      ) : (
        <ProductGrid products={products} />
      )}
    </>
  );
}

export default function HomePage() {
  return (
    <div className="storefront-home">
      <section className="storefront-hero">
        {/* <Fish
          className="storefront-hero-watermark"
          aria-hidden="true"
          focusable="false"
        /> */}
        <div className="storefront-hero-content">
          <p className="storefront-hero-eyebrow">FRESH FROM THE SEA</p>
          <h1>Fresh fish, cut your way.</h1>
          <p className="storefront-hero-description">
            Choose your fish, select your preferred cut, and get it freshly delivered to your doorstep.
          </p>
        </div>
      </section>

      <section className="storefront-products">
        <Suspense fallback={<p>Loading products...</p>}>
          <ProductListing />
        </Suspense>
      </section>
    </div>
  );
}