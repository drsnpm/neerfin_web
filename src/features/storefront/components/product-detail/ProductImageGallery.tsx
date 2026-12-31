"use client";

import { useState } from "react";

import type { Product } from "../../types/storefront.types";
import styles from "./product-detail.module.css";

interface Props {
  product: Product;
}

export default function ProductImageGallery({ product }: Props) {
  const [selection, setSelection] = useState<{
    productId: number;
    imageIndex: number;
  } | null>(null);

  const images = [...(product.images ?? [])].sort(
    (first, second) =>
      Number(second.isPrimary) - Number(first.isPrimary) ||
      first.displayOrder - second.displayOrder
  );
  const selectedIndex =
    selection?.productId === product.id &&
    selection.imageIndex < images.length
      ? selection.imageIndex
      : 0;
  const activeImage = images[selectedIndex];

  return (
    <div className={styles.gallery}>
      <div className={styles.mainImage}>
        {activeImage?.imageUrl ? (
          <img src={activeImage.imageUrl} alt={product.name} />
        ) : (
          <span>No product image available</span>
        )}
      </div>

      {images.length > 1 && (
        <div className={styles.thumbnails} aria-label="Product images">
          {images.map((image, index) => (
            <button
              key={image.id ?? `${image.imageUrl}-${index}`}
              type="button"
              className={`${styles.thumbnail} ${
                selectedIndex === index ? styles.thumbnailSelected : ""
              }`}
              aria-label={`Show product image ${index + 1}`}
              aria-pressed={selectedIndex === index}
              onClick={() =>
                setSelection({
                  productId: product.id,
                  imageIndex: index,
                })
              }
            >
              <img src={image.imageUrl} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
