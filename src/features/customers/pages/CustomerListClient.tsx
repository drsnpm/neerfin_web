
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import CustomerSearch from "../components/CustomerSearch";
import CustomerTable from "../components/CustomerTable";
import {
  getCustomers,
  updateCustomerStatus,
} from "../services/customer.service";
import {
  Customer,
  CustomerPageResponse,
} from "../types/customer.types";

export default function CustomerListClient() {
  const [data, setData] = useState<CustomerPageResponse | null>(null);
  const [name, setName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [active, setActive] = useState("");
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const loadCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getCustomers({
        name,
        mobileNumber,
        active: active === "" ? undefined : active === "true",
        page,
        size: 10,
        sortBy: "name",
        direction: "asc",
      });

      setData(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load customers."
      );
    } finally {
      setLoading(false);
    }
  }, [name, mobileNumber, active, page]);

  useEffect(() => {
    void loadCustomers();
  }, [loadCustomers]);

  function handleSearch() {
    setPage(0);
    // The effect reloads the list when the page or filters change.
    // If already on page zero, the filter state change triggers it.
    if (page === 0) {
      void loadCustomers();
    }
  }

  function handleReset() {
    setName("");
    setMobileNumber("");
    setActive("");
    setPage(0);
  }

  async function handleStatusChange(customer: Customer) {
    const action = customer.active ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${customer.name}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(customer.userId);
      setError("");

      await updateCustomerStatus(customer.userId, {
        active: !customer.active,
      });

      await loadCustomers();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update customer status."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Customers
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your customer accounts.
          </p>
        </div>

        <Link
          href="/admin/customers/new"
          className="rounded-md bg-emerald-700 px-4 py-2 text-center text-sm font-medium text-white"
        >
          Add Customer
        </Link>
      </div>

      <CustomerSearch
        name={name}
        mobileNumber={mobileNumber}
        active={active}
        onNameChange={setName}
        onMobileNumberChange={setMobileNumber}
        onActiveChange={setActive}
        onSearch={handleSearch}
        onReset={handleReset}
      />

      {error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-lg border bg-white p-8 text-center text-gray-500">
          Loading customers...
        </div>
      ) : (
        <>
          <CustomerTable
            customers={data?.customers ?? []}
            onStatusChange={handleStatusChange}
            updatingId={updatingId}
          />

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <p className="text-sm text-gray-500">
              Total customers: {data?.totalElements ?? 0}
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={!data || data.first}
                onClick={() => setPage((current) => Math.max(0, current - 1))}
                className="rounded-md border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm text-gray-600">
                Page {data ? data.page + 1 : 1} of{" "}
                {data?.totalPages ?? 1}
              </span>

              <button
                type="button"
                disabled={!data || data.last}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-md border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
