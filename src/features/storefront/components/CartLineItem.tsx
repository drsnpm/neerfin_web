"use client";

import { useState } from "react";

import { getSellingTypeUnit, isWeightBased } from "@/lib/selling-type";
import { useStorefront } from "../context/StorefrontProvider";
import type { CartItem, Product } from "../types/storefront.types";
import CuttingSelector from "./CuttingSelector";
import QuantityControl from "./QuantityControl";

interface Props {
  item: CartItem;
  product?: Product;
}

export default function CartLineItem({ item, product }: Props) {
  const { updateItem, removeItem } = useStorefront();
  const [busy, setBusy] = useState(false);

  const options = product?.cuttingOptions ?? [];
  const byWeight = isWeightBased(item.sellingType);
  const unit = getSellingTypeUnit(item.sellingType);

  const minQuantity = byWeight
    ? (item.minOrderWeightGrams ?? product?.minOrderWeightGrams ?? 0)
    : 1;
  const step = byWeight
    ? (item.weightIncrementGrams ?? product?.weightIncrementGrams ?? 0)
    : 1;
  const hasValidStep = !byWeight || (minQuantity > 0 && step > 0);

  async function update(quantity: number, cuttingOptionId: number | null) {
    const resolvedQuantity = quantity < minQuantity ? 0 : quantity;
    setBusy(true);

    try {
      await updateItem(item, resolvedQuantity, cuttingOptionId);
    } catch (error) {
      alert(
        error instanceof Error ? error.message : "Unable to update cart."
      );
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);

    try {
      await removeItem(item.cartItemId);
    } catch (error) {
      alert(
        error instanceof Error ? error.message : "Unable to remove item."
      );
    } finally {
      setBusy(false);
    }
  }

  const quantityLabel = byWeight
    ? `${item.quantity.toLocaleString("en-IN")} g`
    : `${item.quantity} fish`;
  const image =
    product?.images?.find((productImage) => productImage.isPrimary) ??
    product?.images?.[0];

  return (
    <article className="cart-line">
      <div className="cart-line-header">
        <div className="cart-line-image">
          {image?.imageUrl ? (
            <img src={image.imageUrl} alt={item.productName} />
          ) : (
            <span>{product ? "No image" : "Loading..."}</span>
          )}
        </div>
        <h3>{item.productName}</h3>
        <button
          type="button"
          className="remove-button"
          disabled={busy}
          onClick={() => void remove()}
        >
          Remove
        </button>
      </div>

      <div className="cart-line-quantity-price">
        <span>
          {item.sellingType === "PROCESSED_WEIGHT"
            ? `${quantityLabel} (after processing)`
            : byWeight
              ? `${quantityLabel} (before processing)`
              : `${quantityLabel} (without cutting)`}
        </span>
        <strong>₹{Number(item.baseSubtotal).toFixed(2)}</strong>
      </div>
      <div className="cart-line-price-breakdown">
        {item.cuttingName && (
          <div>
            <span>{item.cuttingName}</span>
            <span>+₹{Number(item.cuttingSubtotal).toFixed(2)}</span>
          </div>
        )}
        <div className="cart-line-subtotal">
          <strong>Subtotal · {quantityLabel}</strong>
          <strong>₹{Number(item.subtotal).toFixed(2)}</strong>
        </div>
      </div>

      {options.length > 0 && (
        <CuttingSelector
          options={options}
          value={item.cuttingOptionId}
          disabled={busy}
          onChange={(cuttingOptionId) =>
            void update(item.quantity, cuttingOptionId)
          }
        />
      )}

      <QuantityControl
        quantity={item.quantity}
        unit={unit}
        disabled={busy || !hasValidStep}
        onDecrease={() =>
          void update(item.quantity - step, item.cuttingOptionId)
        }
        onIncrease={() =>
          void update(item.quantity + step, item.cuttingOptionId)
        }
      />
    </article>
  );
}
