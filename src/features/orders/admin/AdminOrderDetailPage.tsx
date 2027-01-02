"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { adminOrderApi } from "../services/order-api";
import { loadOrderProductImages } from "../services/order-images";
import { formatOrderStatus, type Order, type OrderStatus } from "../types/order.types";

const money = (v: number) => `₹${Number(v).toFixed(2)}`;
const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = { PLACED: "CONFIRMED", CONFIRMED: "PACKED", PACKED: "OUT_FOR_DELIVERY", OUT_FOR_DELIVERY: "DELIVERED" };

export default function AdminOrderDetailPage() {
  const params = useParams<{ orderId: string }>();
  const id = Number(params.orderId);
  const validId = Number.isSafeInteger(id) && id > 0;
  const [order, setOrder] = useState<Order | null>(null);
  const [productImages, setProductImages] = useState<Record<number, string>>({});
  const [loadedId, setLoadedId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    if (!validId) return () => {
      cancelled = true;
    };

    adminOrderApi.detail(id)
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

  async function run(action: () => Promise<Order>) {
    setBusy(true); setError("");
    try { setOrder(await action()); }
    catch (e) { setError(e instanceof Error ? e.message : "The order could not be updated."); }
    finally { setBusy(false); }
  }

  if (!validId) return <main className="mx-auto max-w-5xl px-4 py-8"><p role="alert" className="rounded-lg bg-red-50 p-4 text-red-700">Invalid order ID.</p><Link href="/admin/orders" className="mt-4 inline-block text-sm font-semibold text-emerald-700">← Back to orders</Link></main>;
  if (loadedId !== id) return <main className="p-8 text-center text-gray-500">Loading order…</main>;
  if (!order) return <main className="mx-auto max-w-5xl px-4 py-8"><p role="alert" className="rounded-lg bg-red-50 p-4 text-red-700">{error || "Order not found."}</p><Link href="/admin/orders" className="mt-4 inline-block text-sm font-semibold text-emerald-700">← Back to orders</Link></main>;
  const next = nextStatus[order.status];
  const canAdminCancel = ["PLACED", "CONFIRMED", "PACKED", "OUT_FOR_DELIVERY"].includes(order.status);
  const stockRestoredOnCancel = order.status === "PLACED" || order.status === "CONFIRMED";
  const cancelPrompt = stockRestoredOnCancel
    ? "Cancel this order and restore stock?"
    : "Cancel this packed or dispatched order? Stock will not be automatically restored.";
  const canCollect = order.paymentMethod === "CASH_ON_DELIVERY" && order.paymentStatus !== "PAID" && (order.status === "OUT_FOR_DELIVERY" || order.status === "DELIVERED");

  return <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
    <Link href="/admin/orders" className="text-sm font-semibold text-emerald-700">← All orders</Link>
    <div className="mt-4 flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm text-gray-500">Order management</p><h1 className="mt-1 text-2xl font-bold">{order.orderNumber}</h1><p className="mt-1 text-sm text-gray-500">{new Date(order.createdAt).toLocaleString("en-IN")}</p></div><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-800">{formatOrderStatus(order.status)}</span></div>
    {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <section className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
          <h2 className="font-semibold">Order items</h2>
          <div className="mt-3 divide-y">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-gray-100 text-center text-xs text-gray-500">
                  {productImages[item.productId] ? (
                    <Image
                      src={productImages[item.productId]}
                      alt={item.productName}
                      width={64}
                      height={64}
                      unoptimized
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span>No image</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{item.productName}</p>
                  <p className="mt-1 text-sm text-gray-500">
                    {item.quantity} {item.quantityUnit.toLowerCase()}
                    {item.cuttingName ? ` · ${item.cuttingName}` : ""}
                  </p>
                  <p className="text-xs text-gray-500">
                    Base {money(item.baseUnitPrice)} · Cutting{" "}
                    {money(item.cuttingPrice)}
                  </p>
                </div>
                <p className="shrink-0 font-semibold">
                  {money(item.lineTotal)}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-2 border-t pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Subtotal</span>
              <span>{money(order.itemsSubtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Delivery</span>
              <span>{money(order.deliveryFee)}</span>
            </div>
            <div className="flex justify-between border-t pt-3 text-base font-bold">
              <span>Total</span>
              <span>{money(order.totalAmount)}</span>
            </div>
          </div>
        </section>
        <section className="rounded-2xl bg-white p-4 shadow-sm sm:p-6"><h2 className="font-semibold">Status history</h2><ol className="mt-3 space-y-4">{order.statusHistory.map((h, i) => <li key={`${h.createdAt}-${i}`} className="border-l-2 border-emerald-200 pl-4"><p className="text-sm font-semibold">{formatOrderStatus(h.status)}</p><p className="text-xs text-gray-500">{new Date(h.createdAt).toLocaleString("en-IN")}{h.changedByName ? ` · ${h.changedByName}` : ""}</p>{h.note && <p className="mt-1 text-sm text-gray-600">{h.note}</p>}</li>)}</ol></section></div>
      <aside className="space-y-4"><section className="rounded-2xl bg-white p-4 shadow-sm sm:p-6"><h2 className="font-semibold">Customer</h2><p className="mt-2 text-sm font-medium">{order.customerName}</p><p className="text-sm text-gray-500">{order.customerMobile}</p></section><section className="rounded-2xl bg-white p-4 shadow-sm sm:p-6"><h2 className="font-semibold">Delivery</h2><p className="mt-2 text-sm">{order.deliveryReceiverName}<br />{order.deliveryReceiverMobile}<br />{order.deliveryAddress}<br />{order.city} – {order.postalCode}</p></section><section className="rounded-2xl bg-white p-4 shadow-sm sm:p-6"><h2 className="font-semibold">Payment</h2><p className="mt-2 text-sm">{order.paymentMethod.replaceAll("_", " ")}</p><p className="mt-1 text-sm">Status: <strong>{order.paymentStatus}</strong></p>{canCollect && <button disabled={busy} onClick={() => { if (window.confirm("Confirm that COD payment has been received?")) void run(() => adminOrderApi.collectCod(order.id)); }} className="mt-3 w-full rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Updating…" : "Mark COD as collected"}</button>}</section>
        <section className="rounded-2xl bg-white p-4 shadow-sm sm:p-6"><h2 className="font-semibold">Update order</h2><p className="mt-1 text-xs text-gray-500">Move the order through the permitted sequence.</p>{next && <button disabled={busy} onClick={() => void run(() => adminOrderApi.updateStatus(order.id, next))} className="mt-3 w-full rounded-lg bg-gray-900 px-3 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Updating…" : `Mark as ${formatOrderStatus(next)}`}</button>}{canAdminCancel && <button disabled={busy} onClick={() => { if (window.confirm(cancelPrompt)) void run(() => adminOrderApi.updateStatus(order.id, "CANCELLED")); }} className="mt-2 w-full rounded-lg bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50">Cancel order</button>}{canAdminCancel && !stockRestoredOnCancel && <p className="mt-2 text-xs text-amber-700">Stock will not be restored automatically after packing.</p>}{!next && !canAdminCancel && <p className="mt-3 text-sm text-gray-500">No further status changes are available.</p>}</section></aside>
    </div>
  </main>;
}
