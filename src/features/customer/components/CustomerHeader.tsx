"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ShoppingCart, UserRound } from "lucide-react";

import { useCustomer } from "../context/CustomerProvider";
import { useStorefront } from "@/features/storefront/context/StorefrontProvider";
import SellingTypeFilter from "@/features/storefront/components/SellingTypeFilter";
import LocationSelector from "./LocationSelector";
import SearchBar from "./SearchBar";
import CustomerModals from "./CustomerModals";

import "./header.css";

const COMPACT_HEADER_SCROLL_THRESHOLD = 180;
const EXPANDED_HEADER_SCROLL_THRESHOLD = 24;

function HomeHeaderFilter() {
  const pathname = usePathname();

  if (pathname !== "/") {
    return null;
  }

  return (
    <div className="customer-header-filter">
      <Suspense
        fallback={
          <div className="selling-type-filter selling-type-filter-loading" />
        }
      >
        <SellingTypeFilter />
      </Suspense>
    </div>
  );
}

export default function CustomerHeader() {
  const router = useRouter();
  const [isCompact, setIsCompact] = useState(false);
  const { customer, openModal } = useCustomer();
  const { cart } = useStorefront();
  const cartItemCount = cart?.itemCount ?? 0;
  const accountName = customer?.name.trim() || "Customer";

  useEffect(() => {
    function updateHeaderOnScroll() {
      setIsCompact((currentlyCompact) =>
        currentlyCompact
          ? window.scrollY > EXPANDED_HEADER_SCROLL_THRESHOLD
          : window.scrollY > COMPACT_HEADER_SCROLL_THRESHOLD
      );
    }

    updateHeaderOnScroll();
    window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateHeaderOnScroll);
  }, []);

  return (
    <>
      <header className="customer-header">
        <div
          className={`customer-header-main${isCompact ? " is-compact" : ""}`}
        >
          <Link href="/" className="customer-logo">
            <Image
              src="/images/neerfin-logo.png"
              alt="Neerfin"
              width={980}
              height={210}
              priority
            />
          </Link>

          <LocationSelector />

          <div className="customer-search-tools">
            <Suspense
              fallback={
                <div className="customer-search customer-search-loading" />
              }
            >
              <SearchBar />
            </Suspense>
          </div>

          <Suspense fallback={null}>
            <HomeHeaderFilter />
          </Suspense>

          <Link
            href="/cart"
            className="header-icon"
            onClick={(event) => {
              if (
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
              ) {
                return;
              }
              event.preventDefault();
              const params = new URLSearchParams({
                session: `${Date.now()}-${Math.random()
                  .toString(36)
                  .slice(2)}`,
              });
              const productMatch = window.location.pathname.match(
                /^\/products\/(\d+)$/
              );
              if (productMatch) {
                params.set("productId", productMatch[1]);
              }
              router.push(`/cart?${params.toString()}`);
            }}
            aria-label={
              cartItemCount
                ? `Shopping cart, ${cartItemCount} ${
                    cartItemCount === 1 ? "item" : "items"
                  }`
                : "Shopping cart"
            }
          >
            <ShoppingCart size={20} aria-hidden="true" />
            {cartItemCount > 0 && (
              <span className="cart-count" aria-hidden="true">
                {cartItemCount > 99 ? "99+" : cartItemCount}
              </span>
            )}
          </Link>

          <button
            className="account-trigger"
            onClick={() =>
              openModal(customer ? "profile" : "login")
            }
            aria-label={
              customer
                ? `Open profile for ${accountName}`
                : "Sign in"
            }
          >
            <span className="account-avatar" aria-hidden="true">
              {customer ? (
                accountName.charAt(0).toUpperCase()
              ) : (
                <UserRound size={17} />
              )}
            </span>
            <span className="account-label">
              {customer ? `Hi, ${accountName}` : "Sign in"}
            </span>
          </button>
        </div>
      </header>

      <CustomerModals />
    </>
  );
}