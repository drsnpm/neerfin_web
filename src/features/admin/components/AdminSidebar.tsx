
"use client";

import { Suspense } from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Tags,
  Scissors,
  Package,
  ShoppingCart,
  Users,
  UserCircle,
  Warehouse,
  MapPin,
  MessageSquareText,
  LogOut,
} from "lucide-react";
import { getAdminProfile } from "../profile/services/admin-profile.service";
import type { AdminProfile } from "../profile/types/admin-profile.types";

const menuItems = [
  {
    label: "Home",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Category",
    href: "/admin/categories",
    icon: Tags,
  },
  {
    label: "Fish Cutting Types",
    href: "/admin/cutting-types",
    icon: Scissors,
  },
  {
    label: "Products",
    href: "/admin/products",
    icon: Package,
  },
  {
    label: "Inventory",
    href: "/admin/inventory",
    icon: Warehouse,
  },
  {
    label: "Orders",
    href: "/admin/orders",
    icon: ShoppingCart,
  },
  {
    label: "Delivery Availability",
    href: "/admin/delivery-pincodes",
    icon: MapPin,
  },
  {
    label: "Customers",
    href: "/admin/customers",
    icon: Users,
  },
  {
    label: "Reviews",
    href: "/admin/reviews",
    icon: MessageSquareText,
  },
];

function AdminSidebarContent() {
  const pathname = usePathname();
  const router = useRouter();
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getAdminProfile()
      .then((data) => {
        if (active) setProfile(data);
      })
      .catch((cause) => {
        if (!active) return;
        const message = cause instanceof Error
          ? cause.message
          : "Unable to load admin profile.";

        if (/login required|unauthorized/i.test(message)) {
          router.replace("/admin/login");
          router.refresh();
          return;
        }

        setError(message);
      })
      .finally(() => {
        if (active) setLoadingProfile(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setError("");

    try {
      const response = await fetch("/api/auth/admin/logout", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Unable to logout. Please try again.");
      }

      window.location.replace("/admin/login");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to logout.");
      setLoggingOut(false);
    }
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gray-200 bg-white">
      <div className="flex h-20 items-center border-b border-gray-200 px-6">
        <Link href="/admin/dashboard" aria-label="Neerfin admin home">
          <Image
            src="/images/neerfin-logo.png"
            alt="Neerfin"
            width={980}
            height={210}
            className="h-12 w-auto"
            priority
          />
        </Link>
      </div>

      <div className="px-5 pb-2 pt-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
          Admin Menu
        </p>
      </div>

      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {menuItems.map((item) => {
          const Icon = item.icon;

          const active =
            pathname === item.href ||
            (item.href !== "/admin/dashboard" &&
              pathname.startsWith(item.href + "/"));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                active
                  ? "bg-emerald-50 text-emerald-800"
                  : "text-gray-600 hover:bg-gray-50 hover:text-emerald-800"
              }`}
            >
              <Icon size={19} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-gray-200 p-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
            <UserCircle size={21} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-gray-900">
              {loadingProfile ? "Loading profile..." : profile?.name?.trim() || "Admin"}
            </p>
            <p className="text-xs text-gray-500">Administrator</p>
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-3 text-xs text-red-600">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LogOut size={17} aria-hidden="true" />
          {loggingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </aside>
  );
}

export default function AdminSidebar() {
  return (
    <Suspense
      fallback={
        <aside className="fixed inset-y-0 left-0 z-40 w-64 border-r border-gray-200 bg-white">
          <div className="p-6">Loading menu...</div>
        </aside>
      }
    >
      <AdminSidebarContent />
    </Suspense>
  );
}
