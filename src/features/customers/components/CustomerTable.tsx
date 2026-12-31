
import Link from "next/link";
import { Customer } from "../types/customer.types";
import CustomerStatus from "./CustomerStatus";

interface CustomerTableProps {
  customers: Customer[];
  onStatusChange: (customer: Customer) => void;
  updatingId: number | null;
}

export default function CustomerTable({
  customers,
  onStatusChange,
  updatingId,
}: CustomerTableProps) {
  if (customers.length === 0) {
    return (
      <div className="rounded-lg border bg-white p-8 text-center text-gray-500">
        No customers found.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-50 text-gray-600">
          <tr>
            <th className="px-5 py-4">ID</th>
            <th className="px-5 py-4">Name</th>
            <th className="px-5 py-4">Mobile Number</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4">Created At</th>
            <th className="px-5 py-4">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {customers.map((customer) => (
            <tr key={customer.userId} className="hover:bg-gray-50">
              <td className="px-5 py-4">{customer.userId}</td>

              <td className="px-5 py-4 font-medium text-gray-900">
                {customer.name}
              </td>

              <td className="px-5 py-4">{customer.mobileNumber}</td>

              <td className="px-5 py-4">
                <CustomerStatus active={customer.active} />
              </td>

              <td className="px-5 py-4">
                {customer.createdAt
                  ? new Date(customer.createdAt).toLocaleDateString()
                  : "-"}
              </td>

              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <Link
                    href={`/admin/customers/${customer.userId}`}
                    className="font-medium text-blue-600 hover:underline"
                  >
                    View
                  </Link>

                  <Link
                    href={`/admin/customers/${customer.userId}/edit`}
                    className="font-medium text-indigo-600 hover:underline"
                  >
                    Edit
                  </Link>

                  <button
                    type="button"
                    disabled={updatingId === customer.userId}
                    onClick={() => onStatusChange(customer)}
                    className={`font-medium hover:underline disabled:opacity-50 ${
                      customer.active ? "text-red-600" : "text-green-600"
                    }`}
                  >
                    {updatingId === customer.userId
                      ? "Updating..."
                      : customer.active
                        ? "Deactivate"
                        : "Activate"}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}
