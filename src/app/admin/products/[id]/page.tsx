
import { Suspense } from "react";
import { notFound } from "next/navigation";
import ViewProductClient from "@/features/products/pages/ViewProductClient";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

function ProductDetailsFallback() {
  return (
    <div className="p-6 text-center text-gray-500">
      Loading product details...
    </div>
  );
}

async function ProductDetailsContent({ params }: Props) {
  const { id } = await params;
  const productId = Number(id);

  if (!Number.isSafeInteger(productId) || productId <= 0) {
    notFound();
  }

  return <ViewProductClient id={productId} />;
}

export default function ProductDetailsPage({ params }: Props) {
  return (
    <Suspense fallback={<ProductDetailsFallback />}>
      <ProductDetailsContent params={params} />
    </Suspense>
  );
}
