
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
// import CustomerStatus from "../components/CustomerStatus";
import CustomerStatus from "../components/CustomerStatus";
import { getCustomerById } from "../services/customer.service";
import { Customer } from "../types/customer.types";

interface ViewCustomerClientProps {
  userId: number;
}

export default function ViewCustomerClient({
  userId,
}: ViewCustomerClientProps) {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadCustomer() {
      try {
        setLoading(true);
        setError("");

        const result = await getCustomerById(userId);

        if (!cancelled) {
          setCustomer(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load customer."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadCustomer();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (loading) {
    return <p className="p-6 text-gray-500">Loading customer...</p>;
  }

  if (error) {
    return (
      <div className="space-y-4">
        <p className="rounded-md bg-red-50 p-3 text-red-700">{error}</p>
        <Link
          href="/admin/customers"
          className="text-emerald-700 hover:underline"
        >
          Back to Customers
        </Link>
      </div>
    );
  }

  if (!customer) {
    return <p className="p-6 text-gray-500">Customer not found.</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/customers"
          className="text-sm text-emerald-700 hover:underline"
        >
          ← Back to Customers
        </Link>

        <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              Customer Details
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              View customer account information.
            </p>
          </div>

          <Link
            href={`/admin/customers/${customer.userId}/edit`}
            className="rounded-md bg-emerald-700 px-4 py-2 text-center text-sm text-white"
          >
            Edit Customer
          </Link>
        </div>
      </div>

      <div className="max-w-2xl divide-y rounded-lg border bg-white">
        <div className="p-5">
          <p className="text-sm text-gray-500">Customer ID</p>
          <p className="mt-1 font-medium">{customer.userId}</p>
        </div>

        <div className="p-5">
          <p className="text-sm text-gray-500">Name</p>
          <p className="mt-1 font-medium">{customer.name}</p>
        </div>

        <div className="p-5">
          <p className="text-sm text-gray-500">Mobile Number</p>
          <p className="mt-1 font-medium">{customer.mobileNumber}</p>
        </div>

        <div className="p-5">
          <p className="text-sm text-gray-500">Role</p>
          <p className="mt-1 font-medium">{customer.role}</p>
        </div>

        <div className="p-5">
          <p className="text-sm text-gray-500">Status</p>
          <div className="mt-2">
            <CustomerStatus active={customer.active} />
          </div>
        </div>

        <div className="p-5">
          <p className="text-sm text-gray-500">Created At</p>
          <p className="mt-1 font-medium">
            {customer.createdAt
              ? new Date(customer.createdAt).toLocaleString()
              : "-"}
          </p>
        </div>
      </div>
    </div>
  );
}
