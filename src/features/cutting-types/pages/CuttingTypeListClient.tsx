
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus, Search } from "lucide-react";

import CuttingTypeTable from "../components/CuttingTypeTable";
import { cuttingTypeService } from "../services/cutting-type.service";
import { CuttingType, CuttingTypePage } from "../types/cutting-type.types";

const PAGE_SIZE = 10;

export default function CuttingTypeListClient() {
  const [data, setData] = useState<CuttingTypePage>({
    cuttingTypes: [],
    page: 0,
    size: PAGE_SIZE,
    totalElements: 0,
    totalPages: 0,
    last: true,
  });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCuttingTypes = useCallback(
    () => cuttingTypeService.getPage(page, PAGE_SIZE, search),
    [page, search]
  );

  useEffect(() => {
    let cancelled = false;

    fetchCuttingTypes()
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setError("");
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load cutting types"
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [fetchCuttingTypes, reloadKey]);

  async function handleDelete(cuttingType: CuttingType) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${cuttingType.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      await cuttingTypeService.delete(cuttingType.id);
      if (data.cuttingTypes.length === 1 && page > 0) {
        setLoading(true);
        setPage((current) => current - 1);
      } else {
        setLoading(true);
        setReloadKey((current) => current + 1);
      }
    } catch (err) {
      window.alert(
        err instanceof Error
          ? err.message
          : "Unable to delete cutting type"
      );
    }
  }

  const availableCount = data.cuttingTypes.filter(
    (item) => item.isActive
  ).length;

  const unavailableCount = data.cuttingTypes.length - availableCount;
  const from = data.totalElements === 0 ? 0 : page * PAGE_SIZE + 1;
  const to = Math.min((page + 1) * PAGE_SIZE, data.totalElements);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#064E3B]">
          Cutting Type Management
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Manage your fish cutting types.
        </p>
      </div>

      <div className="flex flex-col justify-between gap-4 sm:flex-row">
        <div className="relative w-full sm:max-w-md">
          <Search
            size={19}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search cutting types..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(0);
              setLoading(true);
              setError("");
            }}
            className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-600"
          />
        </div>

        <Link
          href="/admin/cutting-types/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          <Plus size={18} />
          Add Cutting Type
        </Link>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="rounded-lg border border-gray-200 bg-white px-5 py-3">
          <p className="text-xs text-gray-500">Total Cutting Types</p>
          <p className="mt-1 text-xl font-bold text-gray-800">
            {data.totalElements}
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white px-5 py-3">
          <p className="text-xs text-gray-500">Available on this page</p>
          <p className="mt-1 text-xl font-bold text-emerald-700">
            {availableCount}
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white px-5 py-3">
          <p className="text-xs text-gray-500">Unavailable on this page</p>
          <p className="mt-1 text-xl font-bold text-gray-600">
            {unavailableCount}
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError("");
              setReloadKey((current) => current + 1);
            }}
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="rounded-xl bg-white p-10 text-center text-gray-500">
          Loading cutting types...
        </div>
      ) : !error ? (
        <CuttingTypeTable
          cuttingTypes={data.cuttingTypes}
          onDelete={handleDelete}
        />
      ) : null}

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
            disabled={page <= 0 || loading}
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
            disabled={loading || data.last}
            className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
