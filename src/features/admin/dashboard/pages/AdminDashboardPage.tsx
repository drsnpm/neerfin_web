"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  CircleAlert,
  PackagePlus,
  ShoppingBag,
  ShoppingCart,
  Users,
} from "lucide-react";
import DashboardMetricCard from "../components/DashboardMetricCard";
import RecentOrdersTable from "../components/RecentOrdersTable";
import { getAdminDashboardData } from "../services/admin-dashboard.service";
import type { AdminDashboardData } from "../types/admin-dashboard.types";

const quickLinks = [
  {
    label: "Add a product",
    description: "Create a product for your catalog",
    href: "/admin/products/new",
    icon: PackagePlus,
  },
  {
    label: "Manage orders",
    description: "Review and update customer orders",
    href: "/admin/orders",
    icon: ShoppingCart,
  },
  {
    label: "Update inventory",
    description: "Check product stock levels",
    href: "/admin/inventory",
    icon: Boxes,
  },
];

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setData(await getAdminDashboardData());
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    getAdminDashboardData()
      .then((dashboardData) => {
        if (active) {
          setData(dashboardData);
          setError("");
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Unable to load dashboard data.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-7">
      {/* <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-800">NEERFIN ADMIN</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Your store overview and the latest activity.
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-900"
        >
          <PackagePlus size={17} aria-hidden="true" />
          Add product
        </Link>
      </header> */}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <div className="flex items-center gap-2">
            <CircleAlert size={18} aria-hidden="true" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void loadDashboard();
            }}
            disabled={loading}
            className="font-semibold underline underline-offset-2 disabled:opacity-60"
          >
            Try again
          </button>
        </div>
      )}

      <section aria-label="Store metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardMetricCard
          label="Total orders"
          value={data?.totalOrders ?? null}
          description="All customer orders"
          icon={ShoppingBag}
          color="emerald"
        />
        <DashboardMetricCard
          label="New orders"
          value={data?.placedOrders ?? null}
          description="Waiting for confirmation"
          icon={ShoppingCart}
          color="amber"
        />
        <DashboardMetricCard
          label="Products"
          value={data?.totalProducts ?? null}
          description="Products in your catalog"
          icon={Boxes}
          color="blue"
        />
        <DashboardMetricCard
          label="Active customers"
          value={data?.activeCustomers ?? null}
          description="Customers with active accounts"
          icon={Users}
          color="violet"
        />
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.8fr)]">
        <div className="space-y-6">
          {loading && !data ? (
            <div
              aria-label="Loading recent orders"
              className="flex h-56 items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-500 shadow-sm"
            >
              Loading dashboard...
            </div>
          ) : error && !data ? (
            <div className="flex h-56 items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 text-center text-sm text-slate-500 shadow-sm">
              Recent orders are unavailable until dashboard data loads.
            </div>
          ) : (
            <RecentOrdersTable orders={data?.recentOrders ?? []} />
          )}
        </div>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <div className="flex items-start gap-3">
              <span className="rounded-xl bg-white p-2.5 text-amber-700 shadow-sm">
                <CircleAlert size={20} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="font-semibold text-slate-900">Orders to confirm</h2>
                <p className="mt-1 text-sm leading-5 text-slate-600">
                  {data
                    ? `${data.placedOrders.toLocaleString("en-IN")} ${data.placedOrders === 1 ? "order is" : "orders are"} waiting for confirmation.`
                    : "Review newly placed orders and confirm the ones you can fulfill."}
                </p>
                <Link
                  href="/admin/orders"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-800 hover:text-amber-900"
                >
                  Review orders <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4">
              <h2 className="font-semibold text-slate-900">Quick actions</h2>
              <p className="mt-1 text-sm text-slate-500">Common store tasks</p>
            </div>
            <div className="space-y-2">
              {quickLinks.map(({ label, description, href, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="group flex items-center gap-3 rounded-xl p-3 transition hover:bg-slate-50"
                >
                  <span className="rounded-lg bg-emerald-50 p-2.5 text-emerald-800">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-slate-800">{label}</span>
                    <span className="mt-0.5 block text-xs text-slate-500">{description}</span>
                  </span>
                  <ArrowRight
                    size={16}
                    aria-hidden="true"
                    className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-800"
                  />
                </Link>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
