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

import { storefrontApi } from "../services/storefront-api";
import type { Cart, CartItem } from "../types/storefront.types";

interface StorefrontContextValue {
  cart: Cart | null;
  loading: boolean;
  activeCartItemByProduct: Record<number, number>;
  refreshCart: () => Promise<void>;
  selectCartItem: (productId: number, cartItemId: number) => void;
  addItem: (
    productId: number,
    quantity: number,
    cuttingOptionId: number | null
  ) => Promise<void>;
  updateItem: (
    item: CartItem,
    quantity: number,
    cuttingOptionId: number | null
  ) => Promise<void>;
  removeItem: (cartItemId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  getItem: (
    productId: number,
    cuttingOptionId: number | null
  ) => CartItem | undefined;
}

const StorefrontContext =
  createContext<StorefrontContextValue | null>(null);

export function StorefrontProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { customer } = useCustomer();

  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeCartItemByProduct, setActiveCartItemByProduct] =
    useState<Record<number, number>>({});

  const selectCartItem = useCallback(
    (productId: number, cartItemId: number) => {
      setActiveCartItemByProduct((current) => ({
        ...current,
        [productId]: cartItemId,
      }));
    },
    []
  );

  const rememberCartItem = useCallback(
    (nextCart: Cart, productId: number, preferredCartItemId?: number) => {
      const item =
        nextCart.items.find(
          (cartItem) =>
            cartItem.productId === productId &&
            cartItem.cartItemId === preferredCartItemId
        ) ??
        nextCart.items.find(
          (cartItem) => cartItem.productId === productId
        );

      setActiveCartItemByProduct((current) => {
        const next = { ...current };

        if (item) {
          next[productId] = item.cartItemId;
        } else {
          delete next[productId];
        }

        return next;
      });
    },
    []
  );

  const refreshCart = useCallback(async () => {
    if (!customer) {
      setCart(null);
      setActiveCartItemByProduct({});
      return;
    }

    setLoading(true);

    try {
      const result = await storefrontApi.getCart();
      setCart(result);
      setActiveCartItemByProduct((current) => {
        const next: Record<number, number> = {};

        for (const item of result.items) {
          if (next[item.productId] === undefined) {
            next[item.productId] =
              current[item.productId] === item.cartItemId
                ? current[item.productId]
                : item.cartItemId;
          }
        }

        for (const item of result.items) {
          if (current[item.productId] === item.cartItemId) {
            next[item.productId] = item.cartItemId;
          }
        }

        return next;
      });
    } catch (error) {
      console.error("Unable to load cart:", error);
    } finally {
      setLoading(false);
    }
  }, [customer]);

  useEffect(() => {
    void refreshCart();
  }, [refreshCart]);

  const addItem = useCallback(
    async (
      productId: number,
      quantity: number,
      cuttingOptionId: number | null
    ) => {
      const result = await storefrontApi.addToCart(
        productId,
        quantity,
        cuttingOptionId
      );

      setCart(result);
      rememberCartItem(
        result,
        productId,
        result.items.find(
          (item) =>
            item.productId === productId &&
            item.cuttingOptionId === cuttingOptionId
        )?.cartItemId
      );
    },
    [rememberCartItem]
  );

  const updateItem = useCallback(
    async (
      item: CartItem,
      quantity: number,
      cuttingOptionId: number | null
    ) => {
      if (quantity <= 0) {
        const result = await storefrontApi.removeCartItem(
          item.cartItemId
        );
        setCart(result);
        rememberCartItem(result, item.productId);
        return;
      }

      const result = await storefrontApi.updateCartItem(
        item.cartItemId,
        quantity,
        cuttingOptionId
      );

      setCart(result);
      rememberCartItem(result, item.productId, item.cartItemId);
    },
    [rememberCartItem]
  );

  const removeItem = useCallback(async (cartItemId: number) => {
    const removedItem = cart?.items.find(
      (item) => item.cartItemId === cartItemId
    );
    const result = await storefrontApi.removeCartItem(cartItemId);
    setCart(result);
    if (removedItem) {
      rememberCartItem(result, removedItem.productId);
    }
  }, [cart, rememberCartItem]);

  const clearCart = useCallback(async () => {
    const result = await storefrontApi.clearCart();
    setCart(result);
    setActiveCartItemByProduct({});
  }, []);

  const getItem = useCallback(
    (productId: number, cuttingOptionId: number | null) => {
      return cart?.items.find(
        (item) =>
          item.productId === productId &&
          item.cuttingOptionId === cuttingOptionId
      );
    },
    [cart]
  );

  const value = useMemo(
    () => ({
      cart,
      loading,
      activeCartItemByProduct,
      refreshCart,
      selectCartItem,
      addItem,
      updateItem,
      removeItem,
      clearCart,
      getItem,
    }),
    [
      cart,
      loading,
      activeCartItemByProduct,
      refreshCart,
      selectCartItem,
      addItem,
      updateItem,
      removeItem,
      clearCart,
      getItem,
    ]
  );

  return (
    <StorefrontContext.Provider value={value}>
      {children}
    </StorefrontContext.Provider>
  );
}

export function useStorefront() {
  const context = useContext(StorefrontContext);

  if (!context) {
    throw new Error(
      "useStorefront must be used inside StorefrontProvider."
    );
  }

  return context;
}