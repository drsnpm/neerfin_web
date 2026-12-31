
import { Suspense } from "react";
import { notFound } from "next/navigation";
import EditProductClient from "@/features/products/pages/EditProductClient";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

function EditProductFallback() {
  return (
    <div className="p-6 text-center text-gray-500">
      Loading product...
    </div>
  );
}

async function EditProductContent({ params }: Props) {
  const { id } = await params;
  const productId = Number(id);

  if (!Number.isSafeInteger(productId) || productId <= 0) {
    notFound();
  }

  return <EditProductClient id={productId} />;
}

export default function EditProductPage({ params }: Props) {
  return (
    <Suspense fallback={<EditProductFallback />}>
      <EditProductContent params={params} />
    </Suspense>
  );
}
