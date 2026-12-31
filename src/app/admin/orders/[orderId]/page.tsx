import { Suspense } from "react";
import AdminOrderDetailPage from "@/features/orders/admin/AdminOrderDetailPage";

export default function Page() {
  return (
    <Suspense fallback={<main className="p-8 text-center text-gray-500">Loading order...</main>}>
      <AdminOrderDetailPage />
    </Suspense>
  );
}
