"use client";

import { useState } from "react";

import {
  calculateEstimatedPrice,
  getSellingTypeLabel,
  getSellingTypeUnit,
  isWeightBased,
  requiresCuttingOption,
} from "@/lib/selling-type";
import { useCustomer } from "@/features/customer/context/CustomerProvider";
import PriceDisplay from "@/features/pricing/components/PriceDisplay";
import RatingSummaryBadge from "@/features/reviews/components/RatingSummaryBadge";
import WishlistButton from "@/features/wishlist/components/WishlistButton";
import ProductShareButton from "@/features/share/components/ProductShareButton";
import { useStorefront } from "../../context/StorefrontProvider";
import type { Product } from "../../types/storefront.types";
import QuantityControl from "../QuantityControl";
import styles from "./product-detail.module.css";

interface Props {
  product: Product;
}

const formatPrice = (price: number | string | null | undefined) =>
  `₹${Number(price ?? 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

export default function ProductPurchasePanel({ product }: Props) {
  const { customer, openModal } = useCustomer();
  const {
    cart,
    activeCartItemByProduct,
    addItem,
    updateItem,
    selectCartItem,
  } = useStorefront();
  const [selection, setSelection] = useState<{
    productId: number;
    cuttingOptionId: number | null;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const options = [...(product.cuttingOptions ?? [])].sort(
    (first, second) => first.displayOrder - second.displayOrder
  );
  const byWeight = isWeightBased(product.sellingType);
  const needsCutting = requiresCuttingOption(product.sellingType);

  const hasValidWeightConfig =
    !byWeight ||
    (product.minOrderWeightGrams != null &&
      product.minOrderWeightGrams > 0 &&
      product.weightIncrementGrams != null &&
      product.weightIncrementGrams > 0);
  const minQuantity = byWeight ? (product.minOrderWeightGrams ?? 0) : 1;
  const quantityStep = byWeight ? (product.weightIncrementGrams ?? 0) : 1;
  const quantityUnit = getSellingTypeUnit(product.sellingType);

  const productCartItems =
    cart?.items.filter((item) => item.productId === product.id) ?? [];
  const cartItem =
    productCartItems.find(
      (item) =>
        item.cartItemId === activeCartItemByProduct[product.id]
    ) ?? productCartItems[0];
  const selectedCuttingOptionId =
    cartItem !== undefined
      ? cartItem.cuttingOptionId
      : selection?.productId === product.id
        ? selection.cuttingOptionId
        : options[0]?.id ?? null;
  const selectedCuttingOption = options.find(
    (option) => option.id === selectedCuttingOptionId
  );

  const quantity = cartItem?.quantity ?? minQuantity;

  const totalPrice = cartItem
    ? Number(cartItem.subtotal)
    : calculateEstimatedPrice(
        product.sellingType,
        byWeight ? product.pricePerKg : product.pricePerFish,
        selectedCuttingOption?.additionalPrice ?? 0,
        quantity
      );

  async function changeCuttingOption(cuttingOptionId: number) {
    const existingItem = productCartItems.find(
      (item) => item.cuttingOptionId === cuttingOptionId
    );

    if (existingItem) {
      selectCartItem(product.id, existingItem.cartItemId);
      setError("");
      return;
    }

    if (!cartItem) {
      setSelection({ productId: product.id, cuttingOptionId });
      setError("");
      return;
    }

    setBusy(true);
    setError("");

    try {
      await updateItem(cartItem, cartItem.quantity, cuttingOptionId);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to change the cutting type."
      );
    } finally {
      setBusy(false);
    }
  }

  async function changeQuantity(nextQuantity: number) {
    if (!hasValidWeightConfig || !cartItem) return;
    if (!customer) {
      openModal("login");
      return;
    }

    const resolvedQuantity = nextQuantity < minQuantity ? 0 : nextQuantity;
    setBusy(true);
    setError("");

    try {
      await updateItem(
        cartItem,
        resolvedQuantity,
        cartItem.cuttingOptionId
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to update the cart."
      );
    } finally {
      setBusy(false);
    }
  }

  async function addToCart() {
    if (!customer) {
      openModal("login");
      return;
    }

    if (!hasValidWeightConfig) {
      setError("Product weight rules are not configured.");
      return;
    }

    if (needsCutting && selectedCuttingOptionId === null) {
      setError("Choose a cutting type before adding this product.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      await addItem(product.id, minQuantity, selectedCuttingOptionId);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to add this product to your cart."
      );
    } finally {
      setBusy(false);
    }
  }

  const canAdd =
    hasValidWeightConfig && (!needsCutting || selectedCuttingOptionId !== null);

  return (
    <div className={styles.details}>
      {product.categoryName && (
        <p className={styles.category}>{product.categoryName}</p>
      )}
      <h1 className={styles.title}>{product.name}</h1>

      {(product.reviewCount ?? 0) > 0 && (
        <a href="#customer-reviews" className={styles.ratingRow}>
          <RatingSummaryBadge
            averageRating={product.averageRating}
            reviewCount={product.reviewCount}
            size="md"
          />
          <span>Read reviews</span>
        </a>
      )}

      <div className={styles.priceBlock}>
        <PriceDisplay
          sellingPrice={byWeight ? product.pricePerKg : product.pricePerFish}
          originalPrice={
            byWeight ? product.originalPricePerKg : product.originalPricePerFish
          }
          discountPercentage={product.discountPercentage}
          unitSuffix={byWeight ? "/ kg" : "/ fish"}
          size="lg"
        />
      </div>

      <div className={styles.actionsRow}>
        <WishlistButton
          productId={product.id}
          productName={product.name}
          variant="pill"
        />
        <ProductShareButton
          productId={product.id}
          productName={product.name}
          sellingPrice={byWeight ? product.pricePerKg : product.pricePerFish}
          originalPrice={
            byWeight ? product.originalPricePerKg : product.originalPricePerFish
          }
          unitSuffix={byWeight ? "/ kg" : "/ fish"}
          variant="pill"
        />
      </div>
      <p className={styles.startingQuantity}>
        {getSellingTypeLabel(product.sellingType)}
      </p>
      {byWeight && hasValidWeightConfig && (
        <div className={styles.weightRules} aria-label="Weight order rules">
          <div className={styles.weightRule}>
            <span>Minimum order</span>
            <strong>{minQuantity.toLocaleString("en-IN")} g</strong>
          </div>
          <div className={styles.weightRule}>
            <span>Increase by</span>
            <strong>+{quantityStep.toLocaleString("en-IN")} g</strong>
          </div>
        </div>
      )}

      <div className={styles.description}>
        <h2>About this product</h2>
        <p>{product.description || "Description not available."}</p>
      </div>

      {options.length > 0 && (
        <fieldset className={styles.cuttingTypes}>
          <legend>Choose cutting type</legend>
          <div className={styles.cuttingOptions}>
            {options.map((option) => (
              <label
                key={option.id}
                className={`${styles.cuttingOption} ${
                  selectedCuttingOptionId === option.id
                    ? styles.cuttingOptionSelected
                    : ""
                }`}
              >
                <input
                  type="radio"
                  name={`cutting-${product.id}`}
                  value={option.id}
                  checked={selectedCuttingOptionId === option.id}
                  disabled={busy}
                  onChange={() => void changeCuttingOption(option.id)}
                />
                <span className={styles.optionName}>
                  {option.cuttingTypeName}
                </span>
                <span className={styles.optionPrice}>
                  {Number(option.additionalPrice) > 0
                    ? `+${formatPrice(option.additionalPrice)}`
                    : "No extra charge"}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {cartItem && hasValidWeightConfig && (
        <div className={styles.quantitySection}>
          <QuantityControl
            quantity={quantity}
            unit={quantityUnit}
            disabled={busy}
            onDecrease={() => void changeQuantity(quantity - quantityStep)}
            onIncrease={() => void changeQuantity(quantity + quantityStep)}
          />
          <p className={styles.startingQuantity}>
            Total: <strong>{formatPrice(totalPrice)}</strong> for{" "}
            {quantity.toLocaleString("en-IN")} {quantityUnit}
          </p>
        </div>
      )}

      {!cartItem && (
        <button
          type="button"
          className={styles.addButton}
          disabled={busy || !canAdd}
          onClick={() => void addToCart()}
        >
          {busy ? "Adding..." : "Add to Cart"}
        </button>
      )}

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
