
"use client";

import {
  getSellingTypeShortLabel,
  isWeightBased,
} from "@/lib/selling-type";
import { InventoryProduct } from "../types/inventory.types";
import { Package, History, Plus } from "lucide-react";

interface InventoryTableProps {
  products: InventoryProduct[];
  onUpdate: (product: InventoryProduct) => void;
  onHistory: (product: InventoryProduct) => void;
}

function getStock(product: InventoryProduct) {
  return isWeightBased(product.sellingType)
    ? product.stockWeightGrams ?? 0
    : product.stockFishCount ?? 0;
}

function formatStock(product: InventoryProduct) {
  const stock = getStock(product);

  if (isWeightBased(product.sellingType)) {
    return `${(stock / 1000).toFixed(3)} kg`;
  }

  return `${stock} Fish`;
}

export default function InventoryTable({
  products,
  onUpdate,
  onHistory,
}: InventoryTableProps) {
  if (products.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
        <Package className="mx-auto mb-3 text-gray-400" size={36} />
        <h3 className="font-semibold text-gray-800">
          No products found
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Products will appear here when available.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-6 py-4">Product</th>
              <th className="px-6 py-4">Selling Type</th>
              <th className="px-6 py-4">Current Stock</th>
              <th className="px-6 py-4">Stock Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {products.map((product) => {
              const stock = getStock(product);
              const inStock = stock > 0;

              return (
                <tr
                  key={product.id}
                  className="transition hover:bg-gray-50"
                >
                  <td className="px-6 py-4">
                    <p className="font-semibold text-gray-900">
                      {product.name}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      ID: {product.id}
                    </p>
                  </td>

                  <td className="px-6 py-4">
                    <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
                      {getSellingTypeShortLabel(product.sellingType)}
                    </span>
                  </td>

                  <td className="px-6 py-4 font-semibold text-gray-800">
                    {formatStock(product)}
                  </td>

                  <td className="px-6 py-4">
                    {!product.isActive ? (
                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                        Inactive Product
                      </span>
                    ) : inStock ? (
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                        In Stock
                      </span>
                    ) : (
                      <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700">
                        Out of Stock
                      </span>
                    )}
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onHistory(product)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
                      >
                        <History size={15} />
                        History
                      </button>

                      <button
                        type="button"
                        onClick={() => onUpdate(product)}
                        disabled={!product.isActive}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-medium text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Plus size={15} />
                        Update Stock
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
