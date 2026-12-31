
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Package,
  CircleCheck,
  CircleAlert,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { isWeightBased } from "@/lib/selling-type";
import InventoryTable from "../components/InventoryTable";
import StockUpdateModal from "../components/StockUpdateModal";
import StockHistory from "../components/StockHistory";

import {
  InventoryProduct,
  ProductPageResponse,
  StockUpdateRequest,
} from "../types/inventory.types";

import {
  getInventoryProducts,
  updateProductStock,
} from "../services/inventory.service";

const PAGE_SIZE = 10;

export default function InventoryClient() {
  const [data, setData] = useState<ProductPageResponse>({
    products: [],
    page: 0,
    size: PAGE_SIZE,
    totalElements: 0,
    totalPages: 0,
    first: true,
    last: true,
  });
  const [selectedProduct, setSelectedProduct] =
    useState<InventoryProduct | null>(null);

  const [historyProduct, setHistoryProduct] =
    useState<InventoryProduct | null>(null);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchProducts = useCallback(
    () => getInventoryProducts(page, PAGE_SIZE, search),
    [page, search]
  );

  useEffect(() => {
    let cancelled = false;

    fetchProducts()
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setError("");
        setSelectedProduct((current) => {
          if (!current) return null;
          return result.products.find((product) => product.id === current.id) ?? null;
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load inventory."
        );
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
          setRefreshing(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [fetchProducts, reloadKey]);

  function refreshProducts() {
    setRefreshing(true);
    setError("");
    setReloadKey((current) => current + 1);
  }

  const products = data.products;
  const totalProducts = data.totalElements;

  const inStock = products.filter((product) => {
    const stock = isWeightBased(product.sellingType)
      ? product.stockWeightGrams ?? 0
      : product.stockFishCount ?? 0;

    return stock > 0;
  }).length;

  const outOfStock = products.length - inStock;
  const from = data.totalElements === 0 ? 0 : page * PAGE_SIZE + 1;
  const to = Math.min((page + 1) * PAGE_SIZE, data.totalElements);

  async function handleStockUpdate(data: StockUpdateRequest) {
    if (!selectedProduct) return;

    await updateProductStock(selectedProduct.id, data);

    setSelectedProduct(null);
    setSuccess("Product stock updated successfully.");

    setRefreshing(true);
    setReloadKey((current) => current + 1);
  }

  function openUpdate(product: InventoryProduct) {
    setSuccess("");
    setSelectedProduct(product);
  }

  function openHistory(product: InventoryProduct) {
    setHistoryProduct(product);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Stock Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage product stock, stock movements and inventory history.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshProducts}
          disabled={loading || refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Products"
          value={totalProducts}
          icon={<Package size={21} />}
          color="blue"
        />

        <StatCard
          title="In Stock on This Page"
          value={inStock}
          icon={<CircleCheck size={21} />}
          color="green"
        />

        <StatCard
          title="Out of Stock on This Page"
          value={outOfStock}
          icon={<CircleAlert size={21} />}
          color="red"
        />
      </div>

      {success && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {success}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
          <button
            type="button"
            onClick={refreshProducts}
            className="ml-2 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-gray-900">
              Product Inventory
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Showing {from}–{to} of {data.totalElements} products
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
                setLoading(true);
                setError("");
              }}
              placeholder="Search product..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
          <RefreshCw
            size={28}
            className="mx-auto animate-spin text-emerald-700"
          />
          <p className="mt-3 text-sm text-gray-500">
            Loading inventory...
          </p>
        </div>
      ) : (
        <InventoryTable
          products={products}
          onUpdate={openUpdate}
          onHistory={openHistory}
        />
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-gray-500">Showing {from}–{to} of {data.totalElements}</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError("");
              setPage((current) => Math.max(0, current - 1));
            }}
            disabled={page <= 0 || loading || refreshing}
            className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={16} /> Previous
          </button>
          <span className="text-sm text-gray-600">
            Page {data.totalPages === 0 ? 0 : page + 1} of {data.totalPages}
          </span>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError("");
              setPage((current) => current + 1);
            }}
            disabled={loading || refreshing || data.last}
            className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {selectedProduct && (
        <StockUpdateModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onSubmit={handleStockUpdate}
        />
      )}

      {historyProduct && (
        <StockHistory
          productId={historyProduct.id}
          productName={historyProduct.name}
          sellingType={historyProduct.sellingType}
          onClose={() => setHistoryProduct(null)}
        />
      )}
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: "blue" | "green" | "red";
}

function StatCard({
  title,
  value,
  icon,
  color,
}: StatCardProps) {
  const styles = {
    blue: "bg-blue-50 text-blue-700",
    green: "bg-emerald-50 text-emerald-700",
    red: "bg-red-50 text-red-700",
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">
          {title}
        </p>

        <div className={`rounded-lg p-2.5 ${styles[color]}`}>
          {icon}
        </div>
      </div>

      <p className="mt-3 text-3xl font-bold text-gray-900">
        {value}
      </p>
    </div>
  );
}
