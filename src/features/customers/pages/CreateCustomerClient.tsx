
"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import CustomerForm from "../components/CustomerForm";
import { createCustomer } from "../services/customer.service";
import { CustomerRequest } from "../types/customer.types";

export default function CreateCustomerClient() {
  const router = useRouter();

  async function handleCreate(data: CustomerRequest) {
    await createCustomer(data);
    router.push("/admin/customers");
    router.refresh();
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

        <h1 className="mt-3 text-2xl font-semibold text-gray-900">
          Add Customer
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Create a new customer account.
        </p>
      </div>

      <CustomerForm
        onSubmit={handleCreate}
        submitLabel="Create Customer"
      />
    </div>
  );
}
