"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { customerOrderApi } from "../services/order-api";
import { loadOrderProductImages } from "../services/order-images";
import {
  formatPaymentStatus,
  formatOrderStatus,
  type Order,
  type OrderStatus,
} from "../types/order.types";

const money = (value: number) => `₹${Number(value).toFixed(2)}`;

function statusClassName(status: OrderStatus) {
  if (status === "DELIVERED") return "bg-emerald-50 text-emerald-700";
  if (status === "CANCELLED") return "bg-red-50 text-red-700";
  if (status === "OUT_FOR_DELIVERY") return "bg-blue-50 text-blue-700";
  return "bg-amber-50 text-amber-700";
}

export default function CustomerOrderDetailPage() {
  const params = useParams<{ orderId: string }>();
  const id = Number(params.orderId);
  const validId = Number.isSafeInteger(id) && id > 0;
  const [order, setOrder] = useState<Order | null>(null);
  const [loadedId, setLoadedId] = useState<number | null>(null);
  const [productImages, setProductImages] = useState<Record<number, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    if (!validId) return () => {
      cancelled = true;
    };

    customerOrderApi.detail(id)
      .then((result) => {
        if (cancelled) return;
        setOrder(result);
        setError("");
        void loadOrderProductImages(
          result.items.map((item) => item.productId)
        ).then((images) => {
          if (!cancelled) {
            setProductImages(images);
          }
        });
      })
      .catch((e) => {
        if (cancelled) return;
        setOrder(null);
        setError(e instanceof Error ? e.message : "Unable to load order.");
      })
      .finally(() => {
        if (!cancelled) setLoadedId(id);
      });

    return () => {
      cancelled = true;
    };
  }, [id, validId]);

  const cancelOrder = useCallback(async () => {
    if (!order || !window.confirm("Cancel this order? This cannot be undone.")) return;
    setBusy(true);
    setError("");
    try {
      setOrder(await customerOrderApi.cancel(order.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to cancel order.");
    } finally {
      setBusy(false);
    }
  }, [order]);

  if (!validId) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          Invalid order ID.
        </div>
        <Link href="/account/orders" className="mt-4 inline-flex text-sm font-semibold text-emerald-700 hover:underline">
          ← Back to my orders
        </Link>
      </div>
    );
  }

  if (loadedId !== id) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="animate-pulse rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          Loading your order...
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {error || "Order not found."}
        </div>
        <Link href="/account/orders" className="mt-4 inline-flex text-sm font-semibold text-emerald-700 hover:underline">
          ← Back to my orders
        </Link>
      </div>
    );
  }

  const deliveredAt = order.statusHistory.find(
    (history) => history.status === "DELIVERED"
  )?.createdAt;
  const formatDateTime = (value: string) =>
    new Date(value).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  return (
    <div className="min-h-[65vh] bg-gray-50">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Link
          href="/account/orders"
          className="text-sm font-semibold text-emerald-700 hover:underline"
        >
          ← Back to my orders
        </Link>

        <header className="mt-5 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
              Order details
            </p>
            {/*<h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
              Order ID #{order.id}
            </h1>*/}
            <p className="mt-1 text-sm text-gray-500">
              Order number {order.orderNumber}
            </p>
          </div>
          <span
            className={`rounded-full px-3.5 py-2 text-sm font-semibold ${statusClassName(order.status)}`}
          >
            {formatOrderStatus(order.status)}
          </span>
        </header>

        {error && (
          <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        <section className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Order placed
            </p>
            <p className="mt-2 text-sm font-semibold text-gray-900">
              {formatDateTime(order.createdAt)}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Order delivered
            </p>
            <p className="mt-2 text-sm font-semibold text-gray-900">
              {deliveredAt ? formatDateTime(deliveredAt) : "Not delivered yet"}
            </p>
          </div>
        </section>

        <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)]">
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="font-bold text-gray-900">Items in this order</h2>
            <div className="mt-3 divide-y divide-gray-100">
              {order.items.map((item) => (
                <div key={item.id} className="flex gap-4 py-4">
                  <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-gray-100 text-xs text-gray-500 sm:h-24 sm:w-24">
                    {productImages[item.productId] ? (
                      <Image
                        src={productImages[item.productId]}
                        alt={item.productName}
                        width={96}
                        height={96}
                        unoptimized
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span>No image</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap justify-between gap-3">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {item.productName}
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                          {item.quantity} {item.quantityUnit.toLowerCase()}
                          {item.cuttingName ? ` · ${item.cuttingName}` : ""}
                        </p>
                      </div>
                      <p className="font-semibold text-gray-900">
                        {money(item.lineTotal)}
                      </p>
                    </div>
                    <p className="mt-2 text-xs text-gray-500">
                      Base {money(item.baseUnitPrice)} · Cutting{" "}
                      {money(item.cuttingPrice)}
                    </p>
                    {order.status === "DELIVERED" && (
                      <Link
                        href={`/products/${item.productId}#customer-reviews`}
                        className="mt-2 inline-flex text-xs font-semibold text-emerald-700 hover:underline"
                      >
                        Write a review →
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3 border-t border-gray-200 pt-4 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Items subtotal</span>
                <span className="font-medium text-gray-900">{money(order.itemsSubtotal)}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Delivery fee</span>
                <span className="font-medium text-gray-900">{money(order.deliveryFee)}</span>
              </div>
              <div className="flex justify-between gap-4 border-t border-gray-200 pt-3 text-base font-bold text-gray-900">
                <span>Order total</span>
                <span>{money(order.totalAmount)}</span>
              </div>
            </div>
          </section>

          <div className="space-y-5">
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="font-bold text-gray-900">Delivery address</h2>
              <p className="mt-3 text-sm font-medium text-gray-900">
                {order.deliveryReceiverName}
              </p>
              <p className="mt-1 text-sm text-gray-600">{order.deliveryReceiverMobile}</p>
              <p className="mt-3 text-sm leading-6 text-gray-600">
                {order.deliveryAddress}
                <br />
                {order.city} – {order.postalCode}
              </p>
            </section>

            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="font-bold text-gray-900">Payment</h2>
              <div className="mt-3 flex items-center justify-between gap-3 text-sm">
                <span className="text-gray-500">Method</span>
                <span className="font-medium text-gray-900">
                  {order.paymentMethod.replaceAll("_", " ")}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 border-t border-gray-100 pt-3 text-sm">
                <span className="text-gray-500">Payment status</span>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    order.paymentStatus === "PAID"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {formatPaymentStatus(order.paymentStatus)}
                </span>
              </div>
            </section>

            {order.status === "PLACED" && (
              <section className="rounded-2xl border border-red-200 bg-white p-5 shadow-sm">
                <h2 className="font-bold text-gray-900">Need to cancel?</h2>
                <p className="mt-1 text-sm text-gray-500">
                  You can cancel while the order is still being prepared.
                </p>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void cancelOrder()}
                  className="mt-4 w-full rounded-lg border border-red-300 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {busy ? "Cancelling..." : "Cancel order"}
                </button>
              </section>
            )}
          </div>
        </div>

        <section className="mt-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="font-bold text-gray-900">Order updates</h2>
          {order.statusHistory.length === 0 ? (
            <p className="mt-3 text-sm text-gray-500">No updates have been added yet.</p>
          ) : (
            <ol className="mt-5 space-y-5">
              {order.statusHistory.map((history, index) => (
                <li key={`${history.createdAt}-${index}`} className="relative border-l-2 border-emerald-100 pl-5">
                  <span className="absolute -left-[7px] top-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-600 ring-2 ring-emerald-100" />
                  <p className="text-sm font-semibold text-gray-900">
                    {formatOrderStatus(history.status)}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {new Date(history.createdAt).toLocaleString("en-IN")}
                    {history.changedByName ? ` · ${history.changedByName}` : ""}
                  </p>
                  {history.note && (
                    <p className="mt-2 text-sm text-gray-600">{history.note}</p>
                  )}
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
