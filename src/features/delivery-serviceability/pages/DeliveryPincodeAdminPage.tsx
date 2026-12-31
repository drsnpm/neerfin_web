"use client";

import { useCallback, useEffect, useState } from "react";
import { MapPin, Plus, Search, ChevronLeft, ChevronRight, X } from "lucide-react";
import DeliveryPincodeForm from "../components/DeliveryPincodeForm";
import DeliveryPincodeTable from "../components/DeliveryPincodeTable";
import {
  createDeliveryPincode,
  getDeliveryPincodes,
  updateDeliveryPincode,
  updateDeliveryPincodeStatus,
} from "../services/delivery-pincode.service";
import type {
  DeliveryPincode,
  DeliveryPincodeInput,
  DeliveryPincodePage,
} from "../types/delivery-pincode.types";

const PAGE_SIZE = 10;
const emptyPage: DeliveryPincodePage = {
  pincodes: [],
  page: 0,
  size: PAGE_SIZE,
  totalElements: 0,
  totalPages: 0,
  last: true,
};

export default function DeliveryPincodeAdminPage() {
  const [data, setData] = useState<DeliveryPincodePage>(emptyPage);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "true" | "false">("all");
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<DeliveryPincode | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getDeliveryPincodes({
        search,
        activeOnly: activeFilter === "all" ? "all" : activeFilter === "true",
        page,
        size: PAGE_SIZE,
      });
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load delivery PIN codes.");
    } finally {
      setLoading(false);
    }
  }, [search, activeFilter, page]);

  useEffect(() => {
    void load();
  }, [load]);

  function applySearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(0);
    setSearch(searchInput.trim());
  }

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
    setNotice("");
  }

  function openEdit(item: DeliveryPincode) {
    setEditing(item);
    setFormOpen(true);
    setNotice("");
  }

  async function save(input: DeliveryPincodeInput) {
    setSaving(true);
    try {
      if (editing) {
        await updateDeliveryPincode(editing.id, input);
        setNotice("Delivery PIN code updated.");
      } else {
        await createDeliveryPincode(input);
        setNotice("Delivery PIN code added.");
      }
      setFormOpen(false);
      setEditing(null);
      setPage(0);
      await loadAfterMutation();
    } finally {
      setSaving(false);
    }
  }

  async function loadAfterMutation() {
    const result = await getDeliveryPincodes({
      search,
      activeOnly: activeFilter === "all" ? "all" : activeFilter === "true",
      page: 0,
      size: PAGE_SIZE,
    });
    setData(result);
    setPage(0);
  }

  async function toggleStatus(item: DeliveryPincode) {
    const next = !item.isActive;
    const confirmed = window.confirm(
      `${next ? "Activate" : "Deactivate"} delivery for PIN code ${item.postalCode}?`,
    );
    if (!confirmed) return;

    setError("");
    setNotice("");
    try {
      await updateDeliveryPincodeStatus(item.id, next);
      setNotice(next ? "Delivery enabled for this PIN code." : "Delivery disabled for this PIN code.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update PIN code status.");
    }
  }

  const from = data.totalElements === 0 ? 0 : page * PAGE_SIZE + 1;
  const to = Math.min((page + 1) * PAGE_SIZE, data.totalElements);

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <MapPin className="text-emerald-700" size={22} />
            <h1 className="text-2xl font-bold text-gray-900">Delivery Availability</h1>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Manage the Indian PIN codes where customers can place delivery orders.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800"
        >
          <Plus size={17} /> Add PIN code
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Total PIN codes</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{data.totalElements}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Shown on this page</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{data.pincodes.length}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Page</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{data.totalPages === 0 ? 0 : page + 1} <span className="text-sm font-medium text-gray-400">/ {data.totalPages}</span></p>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <form onSubmit={applySearch} className="flex w-full gap-2 lg:max-w-xl">
            <div className="relative flex-1">
              <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search PIN, area, city, district or state"
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-9 pr-9 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />
              {searchInput && (
                <button type="button" onClick={() => { setSearchInput(""); setSearch(""); setPage(0); }} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:bg-gray-100" aria-label="Clear search">
                  <X size={15} />
                </button>
              )}
            </div>
            <button type="submit" className="rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 hover:bg-gray-50">Search</button>
          </form>

          <label className="flex items-center gap-2 text-sm text-gray-600">
            <span className="whitespace-nowrap">Availability:</span>
            <select
              value={activeFilter}
              onChange={(event) => { setActiveFilter(event.target.value as "all" | "true" | "false"); setPage(0); }}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-600"
            >
              <option value="all">All PIN codes</option>
              <option value="true">Serviceable only</option>
              <option value="false">Unavailable only</option>
            </select>
          </label>
        </div>

        {error && <div role="alert" className="mx-4 mt-4 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">{error}</div>}
        {notice && <div role="status" className="mx-4 mt-4 rounded-lg bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800">{notice}</div>}

        <DeliveryPincodeTable
          items={data.pincodes}
          loading={loading}
          onEdit={openEdit}
          onToggleStatus={toggleStatus}
        />

        <div className="flex flex-col gap-3 border-t border-gray-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-gray-500">Showing {from}–{to} of {data.totalElements}</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(0, current - 1))}
              disabled={page <= 0 || loading}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} /> Previous
            </button>
            <button
              type="button"
              onClick={() => setPage((current) => current + 1)}
              disabled={data.last || loading}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="presentation">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delivery-pincode-dialog-title"
            className="w-full max-w-2xl rounded-xl bg-white p-5 shadow-xl sm:p-6"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 id="delivery-pincode-dialog-title" className="text-lg font-bold text-gray-900">
                  {editing ? "Edit delivery PIN code" : "Add delivery PIN code"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">Enter the PIN code and its area details.</p>
              </div>
              <button type="button" onClick={() => setFormOpen(false)} disabled={saving} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700" aria-label="Close dialog">
                <X size={18} />
              </button>
            </div>
            <DeliveryPincodeForm
              initialValue={editing}
              saving={saving}
              onCancel={() => setFormOpen(false)}
              onSubmit={save}
            />
          </div>
        </div>
      )}
    </section>
  );
}
