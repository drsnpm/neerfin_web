
"use client";

import { useState } from "react";
import { X, PackagePlus } from "lucide-react";

import { isWeightBased } from "@/lib/selling-type";
import {
    InventoryProduct,
    InventoryTransactionType,
    StockUpdateRequest,
} from "../types/inventory.types";

interface Props {
    product: InventoryProduct;
    onClose: () => void;
    onSubmit: (data: StockUpdateRequest) => Promise<void>;
}

export default function StockUpdateModal({
    product,
    onClose,
    onSubmit,
}: Props) {
    const [transactionType, setTransactionType] =
        useState<InventoryTransactionType>("STOCK_IN");

    const [quantity, setQuantity] = useState("");
    const [reason, setReason] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const isWeight = isWeightBased(product.sellingType);

    const currentStock = isWeight
        ? product.stockWeightGrams ?? 0
        : product.stockFishCount ?? 0;

    const formattedStock = isWeight
        ? `${(currentStock / 1000).toFixed(3)} kg`
        : `${currentStock} Fish`;

    async function handleSubmit(
        e: React.FormEvent<HTMLFormElement>
    ) {
        e.preventDefault();
        setError("");

        const enteredQuantity = Number(quantity);

        if (!Number.isFinite(enteredQuantity)) {
            setError("Enter a valid quantity.");
            return;
        }

        if (isWeight) {
            const grams = enteredQuantity * 1000;

            if (
                !Number.isInteger(grams) ||
                Math.abs(grams) > Number.MAX_SAFE_INTEGER
            ) {
                setError("Weight must be in multiples of 1 gram.");
                return;
            }
        } else if (
            !Number.isSafeInteger(enteredQuantity)
        ) {
            setError("Fish quantity must be a whole number.");
            return;
        }

        if (transactionType === "STOCK_ADJUSTMENT") {
            if (enteredQuantity === 0) {
                setError("Adjustment cannot be zero.");
                return;
            }
        } else if (enteredQuantity <= 0) {
            setError("Quantity must be greater than zero.");
            return;
        }

        if (!reason.trim()) {
            setError("Reason is required.");
            return;
        }

        const finalQuantity = isWeight
            ? Math.round(enteredQuantity * 1000)
            : enteredQuantity;

        // if (
        //   !Number.isSafeInteger(finalQuantity) ||
        //   Math.abs(finalQuantity) > 2147483647
        // ) {
        //   setError("Quantity exceeds the supported limit.");
        //   return;
        // }

        if (
            !Number.isSafeInteger(finalQuantity)
        ) {
            setError("Quantity exceeds the supported limit.");
            return;
        }

        setLoading(true);

        try {
            await onSubmit({
                transactionType,
                quantity: finalQuantity,
                reason: reason.trim(),
            });

            onClose();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to update stock."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-emerald-50 p-2.5">
                            <PackagePlus className="text-emerald-700" size={22} />
                        </div>

                        <div>
                            <h2 className="text-lg font-bold text-gray-900">
                                Update Stock
                            </h2>
                            <p className="text-sm text-gray-500">
                                {product.name}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5 p-6">
                    <div className="rounded-lg bg-gray-50 p-4">
                        <p className="text-xs font-medium text-gray-500">
                            Current Stock
                        </p>
                        <p className="mt-1 text-2xl font-bold text-gray-900">
                            {formattedStock}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                            {isWeight
                                ? "Quantity is managed in grams internally."
                                : "Quantity is managed in fish counts."}
                        </p>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Transaction Type
                        </label>

                        <select
                            value={transactionType}
                            onChange={(e) =>
                                setTransactionType(
                                    e.target.value as InventoryTransactionType
                                )
                            }
                            disabled={loading}
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                        >
                            <option value="STOCK_IN">Stock In</option>
                            <option value="STOCK_OUT">Stock Out</option>
                            <option value="STOCK_ADJUSTMENT">
                                Stock Adjustment
                            </option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Quantity ({isWeight ? "kg" : "Fish"})
                        </label>

                        <input
                            type="number"
                            //   step={isWeight ? "0.001" : "1"}
                            //   min={
                            //     transactionType === "STOCK_ADJUSTMENT"
                            //       ? undefined
                            //       : "0.001"
                            //   }
                            step={isWeight ? "0.001" : "1"}
                            min={
                                transactionType === "STOCK_ADJUSTMENT"
                                    ? undefined
                                    : "1"
                            }
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value)}
                            placeholder={
                                transactionType === "STOCK_ADJUSTMENT"
                                    ? "Use - to decrease stock"
                                    : "Enter quantity"
                            }
                            disabled={loading}
                            required
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                        />

                        {transactionType === "STOCK_ADJUSTMENT" && (
                            <p className="mt-2 text-xs text-gray-500">
                                Positive value increases stock. Negative value decreases stock.
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Reason
                        </label>

                        <textarea
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="Enter reason for stock update"
                            rows={3}
                            maxLength={255}
                            required
                            disabled={loading}
                            className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                        />
                        <p className="mt-1 text-right text-xs text-gray-400">
                            {reason.length}/255
                        </p>
                    </div>

                    {error && (
                        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                            {error}
                        </p>
                    )}

                    <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                            className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                        >
                            {loading ? "Updating..." : "Save Stock"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
