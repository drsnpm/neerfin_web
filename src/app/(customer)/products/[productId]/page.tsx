import { Suspense } from "react";

import ProductDetailPage from "@/features/storefront/pages/ProductDetailPage";

type PageProps = {
  params: Promise<{ productId: string }>;
};

async function ProductDetailRoute({ params }: PageProps) {
  const { productId } = await params;

  return <ProductDetailPage productId={productId} />;
}

export default function Page(props: PageProps) {
  return (
    <Suspense fallback={<p>Loading product...</p>}>
      <ProductDetailRoute params={props.params} />
    </Suspense>
  );
}