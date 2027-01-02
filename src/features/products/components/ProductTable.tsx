
"use client";

import Link from "next/link";
import {
  getSellingTypeShortLabel,
  isWeightBased,
} from "@/lib/selling-type";
import type { Product } from "../types/product.types";
import ProductStatus from "./ProductStatus";
import { deleteProduct } from "../services/product.service";

interface Props {
  products: Product[];
  onRefresh: () => void;
}

export default function ProductTable({
  products,
  onRefresh,
}: Props) {
  async function handleDelete(product: Product) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    try {
      await deleteProduct(product.id);
      onRefresh();
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Unable to delete product."
      );
    }
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <table className="w-full min-w-[1100px] text-left text-sm">
        <thead className="bg-gray-50 text-gray-600">
          <tr>
            <th className="px-5 py-4 font-semibold">Product</th>
            <th className="px-5 py-4 font-semibold">Category</th>
            <th className="px-5 py-4 font-semibold">Selling Type</th>
            <th className="px-5 py-4 font-semibold">Price</th>
            <th className="px-5 py-4 font-semibold">Weight / Rule</th>
            <th className="px-5 py-4 font-semibold">Stock</th>
            <th className="px-5 py-4 font-semibold">Status</th>
            <th className="px-5 py-4 font-semibold">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {products.map((product) => {
            const primaryImage =
              product.images.find((image) => image.isPrimary) ??
              product.images[0];

            const fishWeightRange =
              product.sellingType === "WHOLE_FISH" &&
              product.minFishWeightGrams != null &&
              product.maxFishWeightGrams != null
                ? `${product.minFishWeightGrams.toLocaleString("en-IN")}–${product.maxFishWeightGrams.toLocaleString("en-IN")} g`
                : "—";

            return (
              <tr key={product.id} className="hover:bg-gray-50">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    {primaryImage ? (
                      <img
                        src={primaryImage.imageUrl}
                        alt={product.name}
                        className="h-12 w-12 rounded-lg border object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400">
                        No image
                      </div>
                    )}

                    <div>
                      <p className="font-medium text-gray-900">
                        {product.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        ID: {product.id}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4 text-gray-700">
                  {product.categoryName}
                </td>

                <td className="px-5 py-4">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                    {getSellingTypeShortLabel(product.sellingType)}
                  </span>
                </td>

                <td className="px-5 py-4 font-medium text-gray-800">
                  {isWeightBased(product.sellingType) ? (
                    <div>
                      <p>₹{product.pricePerKg ?? 0}/kg</p>
                      {product.originalPricePerKg != null &&
                        product.originalPricePerKg > (product.pricePerKg ?? 0) && (
                          <p className="mt-0.5 text-xs text-gray-400">
                            <s>₹{product.originalPricePerKg}</s>{" "}
                            <span className="font-semibold text-red-600">
                              {product.discountPercentage ?? 0}% off
                            </span>
                          </p>
                        )}
                    </div>
                  ) : (
                    <div>
                      <p>₹{product.pricePerFish ?? 0}/fish</p>
                      {product.originalPricePerFish != null &&
                        product.originalPricePerFish > (product.pricePerFish ?? 0) && (
                          <p className="mt-0.5 text-xs text-gray-400">
                            <s>₹{product.originalPricePerFish}</s>{" "}
                            <span className="font-semibold text-red-600">
                              {product.discountPercentage ?? 0}% off
                            </span>
                          </p>
                        )}
                    </div>
                  )}
                </td>

                <td className="px-5 py-4 text-gray-700">
                  {isWeightBased(product.sellingType) ? (
                    product.minOrderWeightGrams != null &&
                    product.weightIncrementGrams != null ? (
                      <>
                        Min {product.minOrderWeightGrams.toLocaleString("en-IN")} g
                        <p className="mt-1 text-xs text-gray-400">
                          +{product.weightIncrementGrams.toLocaleString("en-IN")} g step
                        </p>
                      </>
                    ) : (
                      "—"
                    )
                  ) : (
                    <>
                      {fishWeightRange}
                      {fishWeightRange !== "—" && (
                        <p className="mt-1 text-xs text-gray-400">
                          Per fish
                        </p>
                      )}
                    </>
                  )}
                </td>

                <td className="px-5 py-4 text-gray-700">
                  {isWeightBased(product.sellingType)
                    ? `${product.stockWeightGrams ?? 0} g`
                    : `${product.stockFishCount ?? 0} fish`}
                </td>

                <td className="px-5 py-4">
                  <ProductStatus
                    productId={product.id}
                    isActive={product.isActive}
                    isAvailable={product.isAvailable}
                    onUpdated={onRefresh}
                  />
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="font-medium text-blue-600 hover:underline"
                    >
                      View
                    </Link>

                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="font-medium text-emerald-600 hover:underline"
                    >
                      Edit
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleDelete(product)}
                      className="font-medium text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}

          {products.length === 0 && (
            <tr>
              <td
                colSpan={8}
                className="px-5 py-12 text-center text-gray-500"
              >
                No products found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
