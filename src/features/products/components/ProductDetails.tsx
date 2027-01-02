
import Link from "next/link";
import {
  getSellingTypeLabel,
  isWeightBased,
} from "@/lib/selling-type";
import type { Product } from "../types/product.types";

interface Props {
  product: Product;
}

export default function ProductDetails({ product }: Props) {
  const primaryImage =
    product.images.find((image) => image.isPrimary) ??
    product.images[0];

  const fishWeightRange =
    product.minFishWeightGrams != null &&
    product.maxFishWeightGrams != null
      ? `Approx. ${product.minFishWeightGrams.toLocaleString("en-IN")}–${product.maxFishWeightGrams.toLocaleString("en-IN")} g per fish`
      : "Not specified";

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {product.name}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Product ID: {product.id}
          </p>
        </div>

        <Link
          href={`/admin/products/${product.id}/edit`}
          className="rounded-lg bg-emerald-600 px-5 py-2.5 text-center text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Edit Product
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border bg-white p-5">
          <h2 className="mb-4 font-semibold">Product Images</h2>

          {primaryImage ? (
            <img
              src={primaryImage.imageUrl}
              alt={product.name}
              className="mb-4 h-64 w-full rounded-lg object-cover"
            />
          ) : (
            <div className="mb-4 flex h-64 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
              No image
            </div>
          )}

          <div className="grid grid-cols-4 gap-2">
            {product.images.map((image) => (
              <img
                key={image.id}
                src={image.imageUrl}
                alt={product.name}
                className="h-20 w-full rounded-lg border object-cover"
              />
            ))}
          </div>
        </section>

        <section className="space-y-4 rounded-xl border bg-white p-5">
          <h2 className="font-semibold">Product Information</h2>

          <Info label="Name" value={product.name} />
          <Info label="Category" value={product.categoryName} />

          <Info
            label="Selling Type"
            value={getSellingTypeLabel(product.sellingType)}
          />

          <Info
            label="Selling Price"
            value={
              isWeightBased(product.sellingType)
                ? `₹${product.pricePerKg ?? 0} per kg`
                : `₹${product.pricePerFish ?? 0} per fish`
            }
          />

          {(isWeightBased(product.sellingType)
            ? product.originalPricePerKg != null &&
              product.originalPricePerKg > (product.pricePerKg ?? 0)
            : product.originalPricePerFish != null &&
              product.originalPricePerFish > (product.pricePerFish ?? 0)) && (
            <Info
              label="Original Price (MRP)"
              value={
                isWeightBased(product.sellingType)
                  ? `₹${product.originalPricePerKg} per kg (${product.discountPercentage ?? 0}% OFF)`
                  : `₹${product.originalPricePerFish} per fish (${product.discountPercentage ?? 0}% OFF)`
              }
            />
          )}

          {isWeightBased(product.sellingType) && (
            <>
              <Info
                label="Minimum Order Weight"
                value={
                  product.minOrderWeightGrams != null
                    ? `${product.minOrderWeightGrams.toLocaleString("en-IN")} g`
                    : "Not set"
                }
              />
              <Info
                label="Weight Increment"
                value={
                  product.weightIncrementGrams != null
                    ? `${product.weightIncrementGrams.toLocaleString("en-IN")} g`
                    : "Not set"
                }
              />
            </>
          )}

          {product.sellingType === "WHOLE_FISH" && (
            <Info
              label="Approx. Fish Weight"
              value={fishWeightRange}
            />
          )}

          <Info
            label="Stock"
            value={
              isWeightBased(product.sellingType)
                ? `${product.stockWeightGrams ?? 0} grams`
                : `${product.stockFishCount ?? 0} fish`
            }
          />

          <Info
            label="Active"
            value={product.isActive ? "Yes" : "No"}
          />

          <Info
            label="Available"
            value={product.isAvailable ? "Yes" : "No"}
          />

          <div>
            <p className="text-xs font-medium uppercase text-gray-500">
              Description
            </p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-gray-800">
              {product.description || "No description"}
            </p>
          </div>
        </section>
      </div>

      <section className="rounded-xl border bg-white p-5">
        <h2 className="mb-4 font-semibold">Cutting Options</h2>

        {product.cuttingOptions.length === 0 ? (
          <p className="text-sm text-gray-500">
            No cutting options configured.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-4 py-3">Cutting Type</th>
                  <th className="px-4 py-3">Additional Price</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {product.cuttingOptions.map((option) => (
                  <tr key={option.id}>
                    <td className="px-4 py-3">
                      {option.cuttingTypeName}
                    </td>
                    <td className="px-4 py-3">
                      ₹{option.additionalPrice}
                    </td>
                    <td className="px-4 py-3">
                      {option.isActive ? "Active" : "Inactive"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="rounded-xl border bg-white p-5">
        <h2 className="mb-4 font-semibold">Timestamps</h2>
        <Info
          label="Created At"
          value={new Date(product.createdAt).toLocaleString()}
        />
        <Info
          label="Updated At"
          value={new Date(product.updatedAt).toLocaleString()}
        />
      </div>
    </div>
  );
}

function Info({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex flex-col gap-1 border-b border-gray-100 pb-3 sm:flex-row sm:justify-between">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-medium text-gray-900">
        {value}
      </span>
    </div>
  );
}
