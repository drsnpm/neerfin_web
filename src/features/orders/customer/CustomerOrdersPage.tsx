"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { customerOrderApi } from "../services/order-api";
import { loadOrderProductImages } from "../services/order-images";
import {
  formatPaymentStatus,
  formatOrderStatus,
  type OrderPage,
  type OrderStatus,
} from "../types/order.types";

const money = (value: number) => `₹${Number(value).toFixed(2)}`;

function statusClassName(status: OrderStatus) {
  if (status === "DELIVERED") return "bg-emerald-50 text-emerald-700";
  if (status === "CANCELLED") return "bg-red-50 text-red-700";
  if (status === "OUT_FOR_DELIVERY") return "bg-blue-50 text-blue-700";
  return "bg-amber-50 text-amber-700";
}

export default function CustomerOrdersPage() {
  const [data, setData] = useState<OrderPage | null>(null);
  const [page, setPage] = useState(0);
  const [retryKey, setRetryKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [productImages, setProductImages] = useState<Record<number, string>>({});

  useEffect(() => {
    let cancelled = false;

    customerOrderApi.list(page, 10)
      .then((orders) => {
        if (cancelled) return;
        setData(orders);
        setError("");

        void loadOrderProductImages(
          orders.content.flatMap((order) =>
            order.items[0] ? [order.items[0].productId] : []
          )
        ).then((imageUrls) => {
          if (!cancelled) setProductImages(imageUrls);
        });
      })
      .catch((e) => {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Unable to load your orders.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [page, retryKey]);

  return (
    <div className="min-h-[65vh] bg-gray-50">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
              Your account
            </p>
            <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
              My orders
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Check order details and follow your delivery progress.
            </p>
          </div>
          <Link
            href="/"
            className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
          >
            Continue shopping
          </Link>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setRetryKey((current) => current + 1);
              }}
              className="font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-3" aria-label="Loading orders">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-36 animate-pulse rounded-2xl border border-gray-200 bg-white"
              />
            ))}
          </div>
        ) : !data?.content.length ? (
          <section className="rounded-2xl border border-gray-200 bg-white px-5 py-14 text-center shadow-sm">
            <p className="text-sm font-semibold text-emerald-700">Order history</p>
            <h2 className="mt-2 text-xl font-bold text-gray-900">No orders yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
              Once you place an order, its details and delivery updates will appear here.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              Explore seafood
            </Link>
          </section>
        ) : (
          <>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm text-gray-500">
                {data.totalElements} {data.totalElements === 1 ? "order" : "orders"}
              </p>
            </div>
            <div className="space-y-4">
              {data.content.map((order) => (
                <Link
                  key={order.id}
                  href={`/account/orders/${order.id}`}
                  aria-label={`View order ${order.orderNumber}`}
                  className="group block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                >
                  <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition group-hover:border-gray-300 group-hover:shadow-md">
                    <div className="flex items-center gap-4 p-4 sm:gap-5 sm:p-5">
                      <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-gray-100 text-xs text-gray-500 sm:h-24 sm:w-24">
                        {order.items[0] && productImages[order.items[0].productId] ? (
                          <Image
                            src={productImages[order.items[0].productId]}
                            alt={order.items[0].productName}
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
                        <h2 className="truncate text-base font-bold text-gray-900 sm:text-lg">
                          {order.items[0]?.productName ?? "Order items"}
                        </h2>
                        <p className="mt-1 truncate text-sm text-gray-500">
                          Order {order.orderNumber}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {order.items.length}{" "}
                          {order.items.length === 1 ? "item" : "items"} · Placed{" "}
                          {new Date(order.createdAt).toLocaleDateString("en-IN")}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${statusClassName(order.status)}`}
                      >
                        {formatOrderStatus(order.status)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 border-t border-gray-100 bg-gray-50/70 px-4 py-4 sm:grid-cols-3 sm:px-5">
                      <div>
                        <p className="text-xs text-gray-500">Payment status</p>
                        <p className="mt-1 text-sm font-medium text-gray-900">
                          {formatPaymentStatus(order.paymentStatus)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Total</p>
                        <p className="mt-1 text-sm font-bold text-gray-900">
                          {money(order.totalAmount)}
                        </p>
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3">
              <button
                type="button"
                disabled={page === 0 || loading}
                onClick={() => {
                  setLoading(true);
                  setPage((current) => current - 1);
                }}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-sm text-gray-600">
                Page {data.page + 1} of {Math.max(data.totalPages, 1)}
              </span>
              <button
                type="button"
                disabled={data.last || loading}
                onClick={() => {
                  setLoading(true);
                  setPage((current) => current + 1);
                }}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
