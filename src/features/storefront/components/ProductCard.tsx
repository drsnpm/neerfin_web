"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import {
  getSellingTypeUnit,
  isWeightBased,
  requiresCuttingOption,
} from "@/lib/selling-type";
import { useStorefront } from "../context/StorefrontProvider";
import { useCustomer } from "@/features/customer/context/CustomerProvider";
import PriceDisplay from "@/features/pricing/components/PriceDisplay";
import RatingSummaryBadge from "@/features/reviews/components/RatingSummaryBadge";
import WishlistButton from "@/features/wishlist/components/WishlistButton";
import ProductShareButton from "@/features/share/components/ProductShareButton";

import type { Product } from "../types/storefront.types";

import QuantityControl from "./QuantityControl";

interface Props {
  product: Product;
}

const formatPrice = (price?: number | string | null) =>
  `₹${Number(price ?? 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

export default function ProductCard({ product }: Props) {
  const { customer, openModal } = useCustomer();

  const {
    cart,
    activeCartItemByProduct,
    addItem,
    updateItem,
    selectCartItem,
  } = useStorefront();

  const options = [...(product.cuttingOptions ?? [])].sort(
    (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
  );
  const needsCutting = requiresCuttingOption(product.sellingType);
  const byWeight = isWeightBased(product.sellingType);
  const isProcessed = product.sellingType === "PROCESSED_WEIGHT";
  const imageBadgeLabel = isProcessed
    ? "After processing"
    : byWeight
      ? "Before processing"
      : "Per fish";

  const [preferredCuttingOptionId, setPreferredCuttingOptionId] =
    useState<number | null>(options[0]?.id ?? null);

  const [busy, setBusy] = useState(false);
  const cuttingFieldRef = useRef<HTMLDetailsElement>(null);

  const productCartItems =
    cart?.items.filter((item) => item.productId === product.id) ?? [];
  const cartItem =
    productCartItems.find(
      (item) =>
        item.cartItemId === activeCartItemByProduct[product.id]
    ) ??
    productCartItems.find(
      (item) => item.cuttingOptionId === preferredCuttingOptionId
    ) ??
    productCartItems[0];
  const cuttingOptionId =
    cartItem !== undefined
      ? cartItem.cuttingOptionId
      : preferredCuttingOptionId;

  const quantityUnit = getSellingTypeUnit(product.sellingType);
  const hasValidWeightConfig =
    !byWeight ||
    (product.minOrderWeightGrams != null &&
      product.minOrderWeightGrams > 0 &&
      product.weightIncrementGrams != null &&
      product.weightIncrementGrams > 0);
  const minQuantity = byWeight ? (product.minOrderWeightGrams ?? 0) : 1;
  const quantityStep = byWeight ? (product.weightIncrementGrams ?? 0) : 1;

  const image =
    product.images?.find((item) => item.isPrimary) ??
    product.images?.[0];
  const selectedCuttingOption = options.find(
    (option) => option.id === cuttingOptionId
  );

  const canAdd =
    hasValidWeightConfig && (!needsCutting || cuttingOptionId !== null);

  useEffect(() => {
    function closeOnOutsideClick(event: PointerEvent) {
      const field = cuttingFieldRef.current;

      if (
        field &&
        event.target instanceof Node &&
        !field.contains(event.target)
      ) {
        field.open = false;
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () =>
      document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, []);

  function closeCuttingField() {
    if (cuttingFieldRef.current) {
      cuttingFieldRef.current.open = false;
    }
  }

  async function add() {
    if (!customer) {
      openModal("login");
      return;
    }

    if (!hasValidWeightConfig) {
      alert("Product weight rules are not configured.");
      return;
    }

    if (needsCutting && cuttingOptionId === null) {
      alert("Please select a cutting option.");
      return;
    }

    setBusy(true);

    try {
      await addItem(product.id, minQuantity, cuttingOptionId);
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Unable to add item."
      );
    } finally {
      setBusy(false);
    }
  }

  async function changeQuantity(nextQuantity: number) {
    if (!customer) {
      openModal("login");
      return;
    }

    if (!cartItem) return;

    const resolvedQuantity = nextQuantity < minQuantity ? 0 : nextQuantity;
    setBusy(true);

    try {
      await updateItem(cartItem, resolvedQuantity, cuttingOptionId);
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Unable to update cart."
      );
    } finally {
      setBusy(false);
    }
  }

  async function changeCutting(nextId: number) {
    if (!customer) {
      openModal("login");
      return;
    }

    setPreferredCuttingOptionId(nextId);

    if (!cartItem) return;

    const targetItem = productCartItems.find(
      (item) => item.cuttingOptionId === nextId
    );

    if (targetItem) {
      selectCartItem(product.id, targetItem.cartItemId);
      return;
    }

    setBusy(true);

    try {
      await updateItem(cartItem, cartItem.quantity, nextId);
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Unable to change cutting."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="product-card">
      <div className="product-card-media">
        <Link href={`/products/${product.id}`}>
          <div className="product-card-image">
            {image?.imageUrl ? (
              <img src={image.imageUrl} alt={product.name} />
            ) : (
              <div className="product-image-placeholder">Fresh seafood</div>
            )}
          </div>
        </Link>

        <span className="product-card-selling-type">{imageBadgeLabel}</span>
        <RatingSummaryBadge
          averageRating={product.averageRating}
          reviewCount={product.reviewCount}
          size="sm"
          className="product-card-rating"
        />

        <div className="product-card-floating-actions">
          <WishlistButton
            productId={product.id}
            productName={product.name}
            variant="icon"
          />
          <ProductShareButton
            productId={product.id}
            productName={product.name}
            sellingPrice={byWeight ? product.pricePerKg : product.pricePerFish}
            originalPrice={
              byWeight ? product.originalPricePerKg : product.originalPricePerFish
            }
            unitSuffix={byWeight ? "/ kg" : "/ fish"}
            variant="icon"
          />
        </div>
      </div>

      <Link href={`/products/${product.id}`} className="product-card-heading-link">
        <div className="product-card-heading">
          <h3>{product.name}</h3>
        </div>
      </Link>

      <div className="product-card-details">
        {byWeight && (
          <div>
            <PriceDisplay
              sellingPrice={product.pricePerKg}
              originalPrice={product.originalPricePerKg}
              discountPercentage={product.discountPercentage}
              unitSuffix="/ kg"
              size="md"
            />
            {hasValidWeightConfig && (
              <div className="product-card-weight-info">
                <span>Minimum order {minQuantity.toLocaleString("en-IN")} g</span>
                <span>Increase by +{quantityStep.toLocaleString("en-IN")} g</span>
              </div>
            )}
          </div>
        )}

        {!byWeight && (
          <div>
            <PriceDisplay
              sellingPrice={product.pricePerFish}
              originalPrice={product.originalPricePerFish}
              discountPercentage={product.discountPercentage}
              unitSuffix="/ fish"
              size="md"
            />
            <p className="muted">
              Approx. {product.minFishWeightGrams ?? "—"}–
              {product.maxFishWeightGrams ?? "—"} g per fish
            </p>
          </div>
        )}

        <div className="product-card-purchase-controls">
          {options.length > 0 && (
            <details
              ref={cuttingFieldRef}
              className="product-card-cutting-field"
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.preventDefault();
                  closeCuttingField();
                  cuttingFieldRef.current
                    ?.querySelector("summary")
                    ?.focus();
                }
              }}
            >
              <summary
                aria-disabled={busy || options.length === 0}
                onClick={(event) => {
                  if (busy || options.length === 0) {
                    event.preventDefault();
                  }
                }}
              >
                <span className="product-card-cutting-label">
                  Cutting option
                </span>
                <span className="product-card-cutting-value">
                  {selectedCuttingOption?.cuttingTypeName ??
                    "Select cutting option"}
                </span>
                <span
                  className="product-card-cutting-chevron"
                  aria-hidden="true"
                >
                  ▾
                </span>
              </summary>
              <div
                className="product-card-cutting-options"
                aria-label="Cutting options"
              >
                {options.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className={
                      option.id === cuttingOptionId ? "selected" : ""
                    }
                    aria-pressed={option.id === cuttingOptionId}
                    disabled={busy}
                    onClick={() => {
                      void changeCutting(option.id);
                      closeCuttingField();
                    }}
                  >
                    {option.cuttingTypeName}
                    {Number(option.additionalPrice) > 0
                      ? ` (+${formatPrice(option.additionalPrice)})`
                      : ""}
                  </button>
                ))}
              </div>
            </details>
          )}

          <div className="product-card-cart-action">
            {cartItem ? (
              <QuantityControl
                quantity={cartItem.quantity}
                unit={quantityUnit}
                disabled={busy || !hasValidWeightConfig}
                onDecrease={() =>
                  void changeQuantity(cartItem.quantity - quantityStep)
                }
                onIncrease={() =>
                  void changeQuantity(cartItem.quantity + quantityStep)
                }
              />
            ) : (
              <button
                type="button"
                className="primary-button"
                disabled={busy || !canAdd}
                onClick={() => void add()}
              >
                {busy ? "Adding..." : "Add to Cart"}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
