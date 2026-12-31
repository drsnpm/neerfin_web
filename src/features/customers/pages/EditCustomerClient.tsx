
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import CustomerForm from "../components/CustomerForm";
import {
  getCustomerById,
  updateCustomer,
} from "../services/customer.service";
import {
  Customer,
  CustomerRequest,
} from "../types/customer.types";

interface EditCustomerClientProps {
  userId: number;
}

export default function EditCustomerClient({
  userId,
}: EditCustomerClientProps) {
  const router = useRouter();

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

  async function handleUpdate(data: CustomerRequest) {
    await updateCustomer(userId, data);
    router.push(`/admin/customers/${userId}`);
    router.refresh();
  }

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
          href={`/admin/customers/${userId}`}
          className="text-sm text-emerald-700 hover:underline"
        >
          ← Back to Customer Details
        </Link>

        <h1 className="mt-3 text-2xl font-semibold text-gray-900">
          Edit Customer
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Update customer information.
        </p>
      </div>

      <CustomerForm
        initialData={customer}
        onSubmit={handleUpdate}
        submitLabel="Update Customer"
      />
    </div>
  );
}
