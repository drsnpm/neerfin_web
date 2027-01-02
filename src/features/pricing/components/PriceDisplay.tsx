"use client";

import {
  formatInr,
  getDiscountPercentage,
  hasActiveDiscount,
} from "../utils/pricing";
import "./pricing.css";

interface PriceDisplayProps {
  sellingPrice: number | string | null | undefined;
  originalPrice?: number | string | null;
  discountPercentage?: number | null;
  unitSuffix?: string;
  size?: "sm" | "md" | "lg";
  showSavingsBadge?: boolean;
}

export default function PriceDisplay({
  sellingPrice,
  originalPrice,
  discountPercentage,
  unitSuffix = "",
  size = "md",
  showSavingsBadge = true,
}: PriceDisplayProps) {
  const isDiscounted = hasActiveDiscount(sellingPrice, originalPrice);
  const percentOff = isDiscounted
    ? getDiscountPercentage(sellingPrice, originalPrice, discountPercentage)
    : 0;

  return (
    <div className={`price-display price-display-${size}`}>
      <strong className="price-display-current">
        {formatInr(sellingPrice)}
        {unitSuffix ? ` ${unitSuffix}` : ""}
      </strong>

      {isDiscounted && (
        <span className="price-display-original-group">
          <s
            className="price-display-original"
            aria-label={`Original price ${formatInr(originalPrice)}`}
          >
            {formatInr(originalPrice)}
          </s>
          {showSavingsBadge && percentOff > 0 && (
            <span className="price-display-badge">{percentOff}% OFF</span>
          )}
        </span>
      )}
    </div>
  );
}
