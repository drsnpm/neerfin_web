import { Suspense } from "react";
import CustomerOrderDetailPage from "@/features/orders/customer/CustomerOrderDetailPage";

export default function Page() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-4xl px-4 py-12 text-center text-gray-500">Loading order...</main>}>
      <CustomerOrderDetailPage />
    </Suspense>
  );
}
