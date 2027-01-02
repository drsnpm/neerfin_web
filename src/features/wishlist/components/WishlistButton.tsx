"use client";

import { useState, type MouseEvent } from "react";
import { Heart } from "lucide-react";

import { useWishlist } from "../context/WishlistProvider";
import "./wishlist.css";

interface WishlistButtonProps {
  productId: number;
  productName?: string;
  variant?: "icon" | "pill";
  className?: string;
}

export default function WishlistButton({
  productId,
  productName,
  variant = "icon",
  className = "",
}: WishlistButtonProps) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [busy, setBusy] = useState(false);

  const saved = isWishlisted(productId);

  async function handleClick(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    if (busy) return;

    setBusy(true);
    try {
      await toggleWishlist(productId);
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Unable to update wishlist."
      );
    } finally {
      setBusy(false);
    }
  }

  const label = saved
    ? `Remove ${productName ?? "product"} from wishlist`
    : `Save ${productName ?? "product"} to wishlist`;

  return (
    <button
      type="button"
      className={`wishlist-btn wishlist-btn-${variant}${saved ? " is-saved" : ""}${className ? ` ${className}` : ""}`}
      aria-label={label}
      aria-pressed={saved}
      disabled={busy}
      onClick={(event) => void handleClick(event)}
      title={saved ? "Saved in wishlist" : "Add to wishlist"}
    >
      <Heart
        size={variant === "icon" ? 18 : 17}
        fill={saved ? "currentColor" : "none"}
        aria-hidden="true"
      />
      {variant === "pill" && <span>{saved ? "Saved" : "Wishlist"}</span>}
    </button>
  );
}
