import type { ReactNode } from "react";

import { CustomerProvider } from "@/features/customer/context/CustomerProvider";
import CustomerHeader from "@/features/customer/components/CustomerHeader";
import { StorefrontProvider } from "@/features/storefront/context/StorefrontProvider";
import { WishlistProvider } from "@/features/wishlist/context/WishlistProvider";

import "@/features/storefront/storefront.css";

export default function CustomerLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <CustomerProvider>
      <StorefrontProvider>
        <WishlistProvider>
          <CustomerHeader />
          <main>{children}</main>
        </WishlistProvider>
      </StorefrontProvider>
    </CustomerProvider>
  );
}