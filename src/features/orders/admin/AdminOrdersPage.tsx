"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import { adminOrderApi } from "../services/order-api";
import { ORDER_STATUSES, formatOrderStatus, type OrderPage, type OrderStatus } from "../types/order.types";

const money = (v: number) => `₹${Number(v).toFixed(2)}`;

function statusClassName(status: OrderStatus) {
  if (status === "DELIVERED") return "bg-emerald-50 text-emerald-700";
  if (status === "CANCELLED") return "bg-red-50 text-red-700";
  if (status === "OUT_FOR_DELIVERY") return "bg-blue-50 text-blue-700";
  return "bg-amber-50 text-amber-700";
}

export default function AdminOrdersPage() {
  const [data, setData] = useState<OrderPage | null>(null);
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState<OrderStatus | "">("");
  const [keyword, setKeyword] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setData(await adminOrderApi.list({ page, size: 20, status, keyword: search }));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  }, [page, status, search]);

  useEffect(() => {
    let cancelled = false;

    adminOrderApi.list({ page, size: 20, status, keyword: search })
      .then((orders) => {
        if (cancelled) return;
        setData(orders);
        setError("");
      })
      .catch((e) => {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Unable to load orders.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [page, status, search]);

  function applySearch(e: FormEvent) {
    e.preventDefault();
    const nextSearch = keyword.trim();
    const shouldLoadDirectly = nextSearch === search && page === 0;
    setLoading(true);
    setPage(0);
    setSearch(nextSearch);
    if (shouldLoadDirectly) void load();
  }

  function resetFilters() {
    if (search || status || page > 0) setLoading(true);
    setKeyword("");
    setSearch("");
    setStatus("");
    setPage(0);
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          Orders
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Review orders, update fulfilment status and record COD collection.
        </p>
      </div>

      <form
        onSubmit={applySearch}
        className="grid grid-cols-1 gap-3 rounded-2xl bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_220px_auto_auto]"
      >
        <input
          type="search"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Search order number, customer or mobile..."
          className="min-w-0 rounded-lg border border-gray-200 bg-gray-50/70 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
        />
        <select
          value={status}
          onChange={(e) => {
            setLoading(true);
            setStatus(e.target.value as OrderStatus | "");
            setPage(0);
          }}
          className="rounded-lg border border-gray-200 bg-gray-50/70 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
        >
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((orderStatus) => (
            <option key={orderStatus} value={orderStatus}>
              {formatOrderStatus(orderStatus)}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
        >
          Search
        </button>
        <button
          type="button"
          onClick={resetFilters}
          className="rounded-lg px-2 py-2 text-left text-sm font-medium text-gray-600 transition hover:bg-gray-50 hover:text-emerald-700"
        >
          Reset filters
        </button>
      </form>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
            <button
              onClick={() => {
                setLoading(true);
                void load();
              }}
              className="ml-3 font-semibold underline"
            >
            Retry
          </button>
        </div>
      )}

      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{data?.totalElements ?? 0} orders</p>
        {loading && <p className="text-sm text-gray-500">Loading...</p>}
      </div>

      {!loading && (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
          <table className="w-full min-w-[1100px] text-left text-sm">
            <thead className="bg-gray-50/80 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Order</th>
                <th className="px-5 py-3.5 font-semibold">Customer</th>
                <th className="px-5 py-3.5 font-semibold">Date</th>
                <th className="px-5 py-3.5 font-semibold">Amount</th>
                <th className="px-5 py-3.5 font-semibold">Payment</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data?.content.map((order) => (
                <tr
                  key={order.id}
                  className="transition-colors hover:bg-emerald-50/30"
                >
                  <td className="px-5 py-4">
                    <p className="font-medium text-gray-900">{order.orderNumber}</p>
                    <p className="text-xs text-gray-500">ID: {order.id}</p>
                  </td>
                  <td className="px-5 py-4 text-gray-700">
                    {order.customerName}
                    <p className="text-xs text-gray-500">{order.customerMobile}</p>
                  </td>
                  <td className="px-5 py-4 text-gray-700">
                    {new Date(order.createdAt).toLocaleDateString("en-IN")}
                  </td>
                  <td className="px-5 py-4 font-medium text-gray-800">
                    {money(order.totalAmount)}
                  </td>
                  <td className="px-5 py-4 text-gray-700">
                    {order.paymentMethod.replaceAll("_", " ")}
                    <p className="text-xs text-gray-500">{order.paymentStatus}</p>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${statusClassName(order.status)}`}
                    >
                      {formatOrderStatus(order.status)}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="inline-flex rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
                    >
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
              {data?.content.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-gray-500">
                    No orders match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {loading && (
        <div className="rounded-2xl bg-white py-16 text-center text-sm text-gray-500 shadow-sm">
          Loading orders...
        </div>
      )}

      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={page <= 0 || loading}
          onClick={() => {
            setLoading(true);
            setPage((current) => current - 1);
          }}
          className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>
        <span className="text-sm text-gray-600">
          Page {data?.totalPages ? page + 1 : 0} of {data?.totalPages ?? 0}
        </span>
        <button
          type="button"
          disabled={loading || !data || data.last}
          onClick={() => {
            setLoading(true);
            setPage((current) => current + 1);
          }}
          className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}
