"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Banknote, Check, CheckCircle2, ChevronUp } from "lucide-react";

import CustomerAddressSummary from "@/features/customer/components/CustomerAddressSummary";
import { useCustomer } from "@/features/customer/context/CustomerProvider";
import { customerOrderApi } from "@/features/orders/services/order-api";

import { useStorefront } from "../context/StorefrontProvider";
import { storefrontApi } from "../services/storefront-api";
import type {
  CheckoutSummary,
  Product,
} from "../types/storefront.types";
import CartLineItem from "../components/CartLineItem";

type SummaryState =
  | { key: string; summary: CheckoutSummary }
  | { key: string; error: string };

export default function CartPage() {
  const router = useRouter();
  const { cart, loading, refreshCart, clearCart } = useStorefront();
  const {
    customer,
    addresses,
    selectedAddress,
    selectedAddressId,
    loading: customerLoading,
    openModal,
    openAddress,
    selectAddress,
  } = useCustomer();
  const [products, setProducts] = useState<Record<number, Product>>({});
  const [summaryState, setSummaryState] = useState<SummaryState | null>(null);
  const [addressMenuOpen, setAddressMenuOpen] = useState(false);
  const [paymentMenuOpen, setPaymentMenuOpen] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [clearingCart, setClearingCart] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [placedOrder, setPlacedOrder] = useState<{
    id: number;
    orderNumber: string;
  } | null>(null);

  const currentSummaryKey =
    selectedAddressId && cart?.items.length
      ? `${selectedAddressId}:${cart.items
          .map(
            (item) =>
              `${item.cartItemId}-${item.quantity}-${item.cuttingOptionId}`
          )
          .join(",")}:${cart.subtotal}`
      : "";

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        router.back();
      }
    }

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [router]);

  useEffect(() => {
    if (!cart?.items.length) return;

    let active = true;
    Promise.all(
      [...new Set(cart.items.map((item) => item.productId))].map((id) =>
        storefrontApi.getProduct(id)
      )
    )
      .then((result) => {
        if (!active) return;
        const mapped: Record<number, Product> = {};
        result.forEach((product) => {
          mapped[product.id] = product;
        });
        setProducts(mapped);
      })
      .catch(() => {
        // Cart contents remain available if product details cannot be loaded.
      });

    return () => {
      active = false;
    };
  }, [cart?.items]);

  useEffect(() => {
    if (!currentSummaryKey || !selectedAddressId || !customer) return;

    let active = true;
    const requestKey = currentSummaryKey;
    storefrontApi
      .getCheckoutSummary(selectedAddressId)
      .then((summary) => {
        if (active) setSummaryState({ key: requestKey, summary });
      })
      .catch((requestError) => {
        if (active) {
          setSummaryState({
            key: requestKey,
            error:
              requestError instanceof Error
                ? requestError.message
                : "Unable to calculate order total.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [currentSummaryKey, selectedAddressId, customer]);

  const matchingSummaryState =
    summaryState?.key === currentSummaryKey ? summaryState : null;
  const summary =
    matchingSummaryState && "summary" in matchingSummaryState
      ? matchingSummaryState.summary
      : null;
  const summaryLoading = Boolean(
    customer && currentSummaryKey && !matchingSummaryState
  );
  const summaryError =
    matchingSummaryState && "error" in matchingSummaryState
      ? matchingSummaryState.error
      : "";
  const checkoutReady = Boolean(
    customer &&
      !customerLoading &&
      selectedAddressId &&
      cart?.items.length &&
      summary &&
      summary.addressId === selectedAddressId
  );

  async function placeOrder() {
    if (!customer || !selectedAddressId || !checkoutReady || placingOrder) {
      return;
    }

    setPlacingOrder(true);
    setOrderError("");

    try {
      await storefrontApi.getCheckoutSummary(selectedAddressId);
      const order = await customerOrderApi.place({
        addressId: selectedAddressId,
      });

      setPlacedOrder({ id: order.id, orderNumber: order.orderNumber });
      await refreshCart();
    } catch (requestError) {
      setOrderError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to place order."
      );
    } finally {
      setPlacingOrder(false);
    }
  }

  function closeCart() {
    router.back();
  }

  async function removeAllItems() {
    if (!window.confirm("Remove all items from your cart?")) return;

    setClearingCart(true);
    try {
      await clearCart();
    } catch (requestError) {
      alert(
        requestError instanceof Error
          ? requestError.message
          : "Unable to clear your cart."
      );
    } finally {
      setClearingCart(false);
    }
  }

  return (
    <div className="cart-page">
      <button
        type="button"
        className="cart-backdrop"
        aria-label="Close cart"
        onClick={closeCart}
      />

      <section
        className="cart-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-panel-title"
      >
        <div className="cart-panel-top">
          <header className="cart-panel-header">
            <h1 id="cart-panel-title">
              {placedOrder
                ? "Order placed"
                : `Your Cart${cart?.itemCount ? ` (${cart.itemCount})` : ""}`}
            </h1>
            <button
              type="button"
              className="cart-close-button"
              aria-label="Close cart"
              onClick={closeCart}
            >
              ×
            </button>
          </header>

          {!placedOrder && !loading && Boolean(cart?.items.length) && (
            <section className="cart-address">
              <div className="cart-address-picker">
                <button
                  type="button"
                  className="cart-address-trigger"
                  aria-expanded={addressMenuOpen}
                  aria-controls="cart-address-menu"
                  disabled={customerLoading}
                  onClick={() =>
                    setAddressMenuOpen((isOpen) => !isOpen)
                  }
                >
                  <span className="cart-address-icon" aria-hidden="true">
                    ⌖
                  </span>
                  <span className="cart-address-trigger-text">
                    <small>Deliver to</small>
                    {customerLoading ? (
                      <strong>Loading address...</strong>
                    ) : selectedAddress ? (
                      <CustomerAddressSummary address={selectedAddress} />
                    ) : (
                      <strong>Select delivery location</strong>
                    )}
                  </span>
                  <span className="cart-address-arrow" aria-hidden="true">
                    ⌄
                  </span>
                </button>

                {addressMenuOpen && (
                  <div
                    className="cart-address-menu"
                    id="cart-address-menu"
                    aria-label="Delivery addresses"
                  >
                    {customerLoading ? (
                      <p className="cart-address-message">Loading addresses...</p>
                    ) : !customer ? (
                      <>
                        <p className="cart-address-message">
                          Sign in to choose a delivery address.
                        </p>
                        <button
                          type="button"
                          className="cart-add-address"
                          onClick={() => {
                            setAddressMenuOpen(false);
                            openModal("login");
                          }}
                        >
                          Sign in
                        </button>
                      </>
                    ) : (
                      <>
                        {addresses.length ? (
                          addresses.map((address) => (
                            <button
                              key={address.id}
                              type="button"
                              className={`cart-address-option${
                                address.id === selectedAddressId
                                  ? " selected"
                                  : ""
                              }`}
                              aria-pressed={address.id === selectedAddressId}
                              onClick={() => {
                                selectAddress(address.id);
                                setAddressMenuOpen(false);
                              }}
                            >
                              <CustomerAddressSummary address={address} />
                            </button>
                          ))
                        ) : (
                          <p className="cart-address-message">
                            Add a delivery address to continue.
                          </p>
                        )}
                        <button
                          type="button"
                          className="cart-add-address"
                          onClick={() => {
                            setAddressMenuOpen(false);
                            openAddress();
                          }}
                        >
                          + Add delivery address
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              {summary && summary.addressId === selectedAddressId && (
                <p className="cart-delivery-available" role="status">
                  Delivery is available at this address.
                </p>
              )}
            </section>
          )}
        </div>

        <div className="cart-panel-body">
          {placedOrder ? (
            <section className="cart-order-success" role="status">
              <CheckCircle2
                className="cart-order-success-icon"
                size={52}
                aria-hidden="true"
              />
              <h2>Order placed successfully!</h2>
              <p>
                Your order <strong>{placedOrder.orderNumber}</strong> has been
                received. We’ll get it ready for delivery.
              </p>
              <button
                type="button"
                className="primary-button cart-view-order"
                onClick={() =>
                  router.push(`/account/orders/${placedOrder.id}`)
                }
              >
                View order details
              </button>
              <button
                type="button"
                className="cart-continue-shopping"
                onClick={closeCart}
              >
                Continue shopping
              </button>
            </section>
          ) : loading || customerLoading ? (
            <p>Loading cart...</p>
          ) : !cart?.items.length ? (
            <div className="empty-cart">
              <h2>Your cart is empty</h2>
              <p>Add some fresh seafood to get started.</p>
              <button
                type="button"
                className="primary-button"
                onClick={() => router.push("/")}
              >
                Explore products
              </button>
            </div>
          ) : (
            <>
              <section className="cart-items">
                <div className="cart-items-heading">
                  <h2>Items</h2>
                  <button
                    type="button"
                    className="cart-clear-button"
                    disabled={clearingCart}
                    onClick={() => void removeAllItems()}
                  >
                    {clearingCart ? "Removing..." : "Remove all"}
                  </button>
                </div>
                {cart.items.map((item) => (
                  <CartLineItem
                    key={item.cartItemId}
                    item={item}
                    product={products[item.productId]}
                  />
                ))}
              </section>

              <section className="cart-summary">
                <h2>Price details</h2>
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span>
                    ₹
                    {Number(
                      summary?.itemsSubtotal ?? cart.subtotal
                    ).toFixed(2)}
                  </span>
                </div>
                <div className="summary-row">
                  <span>Delivery</span>
                  <span>
                    {summary
                      ? Number(summary.deliveryFee) === 0
                        ? "FREE"
                        : `₹${Number(summary.deliveryFee).toFixed(2)}`
                      : summaryLoading
                        ? "Checking..."
                        : summaryError
                          ? "Unavailable"
                          : "Select address"}
                  </span>
                </div>
                <div className="summary-row total-row">
                  <strong>Total</strong>
                  <strong>
                    {summary
                      ? `₹${Number(summary.totalAmount).toFixed(2)}`
                      : "—"}
                  </strong>
                </div>
                {summaryError && (
                  <p className="error-message" role="alert">
                    {summaryError}
                  </p>
                )}
              </section>
            </>
          )}
        </div>

        {!placedOrder &&
          !loading &&
          !customerLoading &&
          Boolean(cart?.items.length) && (
          <footer className="cart-panel-footer">
            {orderError && (
              <p className="error-message cart-order-error" role="alert">
                {orderError}
              </p>
            )}
            <div className="cart-payment-control">
              <button
                type="button"
                className="cart-payment-trigger"
                aria-expanded={paymentMenuOpen}
                aria-controls="cart-payment-menu"
                onClick={() => setPaymentMenuOpen((isOpen) => !isOpen)}
              >
                <Banknote size={19} aria-hidden="true" />
                <span>
                  <small>PAY USING</small>
                  <strong>Cash on Delivery</strong>
                </span>
                <ChevronUp
                  size={16}
                  aria-hidden="true"
                  className={paymentMenuOpen ? "is-open" : ""}
                />
              </button>
              {paymentMenuOpen && (
                <div
                  className="cart-payment-menu"
                  id="cart-payment-menu"
                  role="group"
                  aria-label="Payment method"
                >
                  <button
                    type="button"
                    className="cart-payment-option"
                    aria-pressed="true"
                    onClick={() => setPaymentMenuOpen(false)}
                  >
                    <Banknote size={19} aria-hidden="true" />
                    <span>
                      <strong>Cash on Delivery</strong>
                      <small>Pay when your order is delivered</small>
                    </span>
                    <Check size={18} aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
            <button
              type="button"
              className="primary-button cart-place-order"
              disabled={
                placingOrder ||
                customerLoading ||
                (Boolean(selectedAddressId) &&
                  (!checkoutReady || summaryLoading))
              }
              onClick={() => {
                if (!selectedAddressId) {
                  setAddressMenuOpen(true);
                  return;
                }
                void placeOrder();
              }}
            >
              <span>
                {placingOrder
                  ? "Placing order..."
                  : !selectedAddressId
                    ? "Select address"
                    : summaryLoading
                      ? "Checking..."
                      : summaryError
                        ? "Delivery unavailable"
                        : "Place order"}
              </span>
              {summary && (
                <strong>₹{Number(summary.totalAmount).toFixed(2)}</strong>
              )}
            </button>
          </footer>
        )}
      </section>
    </div>
  );
}
