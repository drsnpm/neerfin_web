import { storefrontApi } from "@/features/storefront/services/storefront-api";

export async function loadOrderProductImages(
  productIds: number[]
): Promise<Record<number, string>> {
  const uniqueIds = [...new Set(productIds)];
  const results = await Promise.allSettled(
    uniqueIds.map(async (productId) => {
      const product = await storefrontApi.getProduct(productId);
      const image =
        product.images.find((item) => item.isPrimary) ??
        product.images[0];
      return [productId, image?.imageUrl ?? ""] as const;
    })
  );

  const images: Record<number, string> = {};
  results.forEach((result, index) => {
    if (result.status === "rejected") {
      console.warn(
        `Unable to load image for ordered product ${uniqueIds[index]}.`,
        result.reason
      );
      return;
    }

    const [productId, imageUrl] = result.value;
    if (imageUrl) {
      images[productId] = imageUrl;
    }
  });

  return images;
}
