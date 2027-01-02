"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { useCustomer } from "@/features/customer/context/CustomerProvider";
import { wishlistService } from "../services/wishlist.service";

interface WishlistContextValue {
  productIds: number[];
  count: number;
  loading: boolean;
  isWishlisted: (productId: number) => boolean;
  toggleWishlist: (productId: number) => Promise<void>;
  refreshWishlistIds: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { customer, openModal } = useCustomer();
  const [productIds, setProductIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);

  const refreshWishlistIds = useCallback(async () => {
    if (!customer) {
      setProductIds([]);
      return;
    }

    setLoading(true);
    try {
      const response = await wishlistService.getWishlistIds();
      setProductIds(response.productIds ?? []);
    } catch (error) {
      console.error("Unable to load wishlist:", error);
    } finally {
      setLoading(false);
    }
  }, [customer]);

  useEffect(() => {
    let active = true;

    if (!customer) {
      Promise.resolve().then(() => {
        if (active) {
          setProductIds([]);
          setLoading(false);
        }
      });
      return () => {
        active = false;
      };
    }

    wishlistService
      .getWishlistIds()
      .then((response) => {
        if (active) {
          setProductIds(response.productIds ?? []);
        }
      })
      .catch((error) => {
        console.error("Unable to load wishlist:", error);
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [customer]);

  const idSet = useMemo(() => new Set(productIds), [productIds]);

  const isWishlisted = useCallback(
    (productId: number) => idSet.has(productId),
    [idSet]
  );

  const toggleWishlist = useCallback(
    async (productId: number) => {
      if (!customer) {
        openModal("login");
        return;
      }

      const wasSaved = idSet.has(productId);

      // Optimistic update
      setProductIds((current) =>
        wasSaved
          ? current.filter((id) => id !== productId)
          : [productId, ...current]
      );

      try {
        const result = wasSaved
          ? await wishlistService.remove(productId)
          : await wishlistService.add(productId);
        setProductIds(result.productIds ?? []);
      } catch (error) {
        // Revert optimistic update on failure
        setProductIds((current) =>
          wasSaved
            ? current.includes(productId)
              ? current
              : [productId, ...current]
            : current.filter((id) => id !== productId)
        );
        throw error;
      }
    },
    [customer, idSet, openModal]
  );

  const value = useMemo(
    () => ({
      productIds,
      count: productIds.length,
      loading,
      isWishlisted,
      toggleWishlist,
      refreshWishlistIds,
    }),
    [productIds, loading, isWishlisted, toggleWishlist, refreshWishlistIds]
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used inside WishlistProvider.");
  }
  return context;
}
