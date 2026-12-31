
"use client";

import { useEffect, useState } from "react";
import { X, History, ArrowDown, ArrowUp, RefreshCw } from "lucide-react";

import { isWeightBased } from "@/lib/selling-type";
import { SellingType, StockTransaction } from "../types/inventory.types";
import { getProductStockHistory } from "../services/inventory.service";

interface Props {
  productId: number;
  productName: string;
  sellingType: SellingType;
  onClose: () => void;
}

function formatQuantity(
  quantity: number,
  sellingType: SellingType
) {
  const value = isWeightBased(sellingType)
    ? `${(Math.abs(quantity) / 1000).toFixed(3)} kg`
    : `${Math.abs(quantity)} Fish`;

  return quantity > 0 ? `+${value}` : `-${value}`;
}

export default function StockHistory({
  productId,
  productName,
  sellingType,
  onClose,
}: Props) {
  const [history, setHistory] = useState<StockTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadHistory() {
      try {
        const data = await getProductStockHistory(productId);

        if (active) {
          setHistory(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load history."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadHistory();

    return () => {
      active = false;
    };
  }, [productId]);

  function transactionIcon(type: string) {
    if (type === "STOCK_IN") {
      return <ArrowDown size={17} />;
    }

    if (type === "STOCK_OUT") {
      return <ArrowUp size={17} />;
    }

    return <RefreshCw size={17} />;
  }

  function transactionColor(type: string) {
    if (type === "STOCK_IN") {
      return "bg-emerald-50 text-emerald-700";
    }

    if (type === "STOCK_OUT") {
      return "bg-red-50 text-red-700";
    }

    return "bg-blue-50 text-blue-700";
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-50 p-2.5">
              <History className="text-emerald-700" size={21} />
            </div>

            <div>
              <h2 className="font-bold text-gray-900">
                Stock History
              </h2>
              <p className="text-sm text-gray-500">
                {productName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <p className="py-10 text-center text-sm text-gray-500">
              Loading stock history...
            </p>
          ) : error ? (
            <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {error}
            </p>
          ) : history.length === 0 ? (
            <div className="py-12 text-center">
              <History
                size={36}
                className="mx-auto mb-3 text-gray-300"
              />
              <p className="font-medium text-gray-700">
                No stock transactions found
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Stock updates will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-gray-200 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`rounded-lg p-2 ${transactionColor(
                          item.transactionType
                        )}`}
                      >
                        {transactionIcon(item.transactionType)}
                      </div>

                      <div>
                        <p className="font-semibold text-gray-900">
                          {item.transactionType.replaceAll("_", " ")}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          Transaction #{item.id}
                        </p>
                      </div>
                    </div>

                    <p
                      className={`font-bold ${
                        item.quantityDelta > 0
                          ? "text-emerald-700"
                          : "text-red-600"
                      }`}
                    >
                      {formatQuantity(
                        item.quantityDelta,
                        sellingType
                      )}
                    </p>
                  </div>

                  <div className="mt-4 grid gap-3 border-t border-gray-100 pt-3 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-gray-400">
                        Reason
                      </p>
                      <p className="mt-1 text-sm text-gray-700">
                        {item.reason || "—"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">
                        Updated By
                      </p>
                      <p className="mt-1 text-sm text-gray-700">
                        {item.createdByName || "Unknown"}
                      </p>
                      {item.createdByMobileNumber && (
                        <p className="text-xs text-gray-400">
                          {item.createdByMobileNumber}
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <p className="text-xs text-gray-400">
                        Transaction Date
                      </p>
                      <p className="mt-1 text-sm text-gray-700">
                        {new Date(item.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
