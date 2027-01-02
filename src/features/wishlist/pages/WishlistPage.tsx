"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Trash2 } from "lucide-react";

import { isWeightBased } from "@/lib/selling-type";
import { useCustomer } from "@/features/customer/context/CustomerProvider";
import PriceDisplay from "@/features/pricing/components/PriceDisplay";
import RatingSummaryBadge from "@/features/reviews/components/RatingSummaryBadge";
import { useWishlist } from "../context/WishlistProvider";
import { wishlistService } from "../services/wishlist.service";
import type { WishlistItem } from "../types/wishlist.types";
import "../components/wishlist.css";

export default function WishlistPage() {
  const { customer, loading: customerLoading, openModal } = useCustomer();
  const { toggleWishlist } = useWishlist();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loadedForCustomerId, setLoadedForCustomerId] = useState<number | null>(
    null
  );
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState<number | null>(null);

  const customerId = customer?.userId ?? null;
  const loading =
    customerLoading || (customerId !== null && loadedForCustomerId !== customerId);

  useEffect(() => {
    if (customerLoading || customerId === null) return;

    let active = true;

    wishlistService
      .getWishlist()
      .then((data) => {
        if (active) {
          setItems(data);
          setError("");
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load your wishlist."
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoadedForCustomerId(customerId);
        }
      });

    return () => {
      active = false;
    };
  }, [customerId, customerLoading]);

  async function handleRemove(productId: number) {
    setRemovingId(productId);
    try {
      await toggleWishlist(productId);
      setItems((current) =>
        current.filter((item) => item.productId !== productId)
      );
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Unable to remove item from wishlist."
      );
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <section className="wishlist-page">
      <header className="wishlist-page-header">
        <div>
          <h1>My Wishlist</h1>
          <p>
            {customer
              ? `${items.length} saved ${items.length === 1 ? "item" : "items"}`
              : "Sign in to view your saved seafood picks"}
          </p>
        </div>
      </header>

      {customerLoading || loading ? (
        <p>Loading wishlist...</p>
      ) : !customer ? (
        <div className="wishlist-empty">
          <Heart size={36} color="#94a3b8" aria-hidden="true" />
          <h2>Sign in to see your wishlist</h2>
          <p>Save your favorite fresh fish and easily find them later.</p>
          <button
            type="button"
            className="wishlist-empty-cta"
            onClick={() => openModal("login")}
          >
            Sign in
          </button>
        </div>
      ) : error ? (
        <p className="error-message" role="alert">
          {error}
        </p>
      ) : items.length === 0 ? (
        <div className="wishlist-empty">
          <Heart size={36} color="#94a3b8" aria-hidden="true" />
          <h2>Your wishlist is empty</h2>
          <p>Tap the heart icon on any product to save it here.</p>
          <Link href="/" className="wishlist-empty-cta">
            Explore products
          </Link>
        </div>
      ) : (
        <div className="wishlist-grid">
          {items.map((item) => {
            const byWeight = isWeightBased(item.sellingType);
            const sellingPrice = byWeight ? item.pricePerKg : item.pricePerFish;
            const originalPrice = byWeight
              ? item.originalPricePerKg
              : item.originalPricePerFish;

            return (
              <article key={item.wishlistItemId} className="wishlist-card">
                <div className="wishlist-card-media">
                  <Link
                    href={`/products/${item.productId}`}
                    className="wishlist-card-image-link"
                    aria-label={`View ${item.productName}`}
                  >
                    {item.primaryImageUrl ? (
                      <img src={item.primaryImageUrl} alt={item.productName} />
                    ) : (
                      <div className="product-image-placeholder">
                        Fresh seafood
                      </div>
                    )}
                  </Link>

                  <button
                    type="button"
                    className="wishlist-remove-btn"
                    aria-label={`Remove ${item.productName} from wishlist`}
                    title="Remove from wishlist"
                    disabled={removingId === item.productId}
                    onClick={() => void handleRemove(item.productId)}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>

                <Link
                  href={`/products/${item.productId}`}
                  className="wishlist-card-content"
                >
                  <h2 className="wishlist-card-title">{item.productName}</h2>

                  <RatingSummaryBadge
                    averageRating={item.averageRating}
                    reviewCount={item.reviewCount}
                    size="sm"
                  />

                  <PriceDisplay
                    sellingPrice={sellingPrice}
                    originalPrice={originalPrice}
                    discountPercentage={item.discountPercentage}
                    unitSuffix={byWeight ? "/ kg" : "/ fish"}
                    size="sm"
                  />

                  {!item.isAvailable && (
                    <span className="wishlist-card-unavailable">
                      Currently unavailable
                    </span>
                  )}
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
