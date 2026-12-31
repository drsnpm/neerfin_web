import type { ReactNode } from "react";

import { CustomerProvider } from "@/features/customer/context/CustomerProvider";
import CustomerHeader from "@/features/customer/components/CustomerHeader";
import { StorefrontProvider } from "@/features/storefront/context/StorefrontProvider";

import "@/features/storefront/storefront.css";

export default function CustomerLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <CustomerProvider>
      <StorefrontProvider>
        <CustomerHeader />
        <main>{children}</main>
      </StorefrontProvider>
    </CustomerProvider>
  );
}