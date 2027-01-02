export function formatInr(amount?: number | string | null): string {
  return `₹${Number(amount ?? 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
}

export function getDiscountPercentage(
  sellingPrice?: number | string | null,
  originalPrice?: number | string | null,
  serverPercentage?: number | null
): number {
  if (typeof serverPercentage === "number" && serverPercentage > 0) {
    return Math.round(serverPercentage);
  }

  const selling = Number(sellingPrice ?? 0);
  const original = Number(originalPrice ?? 0);

  if (!Number.isFinite(selling) || !Number.isFinite(original)) {
    return 0;
  }
  if (original <= 0 || original <= selling) {
    return 0;
  }

  return Math.round(((original - selling) / original) * 100);
}

export function hasActiveDiscount(
  sellingPrice?: number | string | null,
  originalPrice?: number | string | null
): boolean {
  const selling = Number(sellingPrice ?? 0);
  const original = Number(originalPrice ?? 0);
  return (
    Number.isFinite(selling) &&
    Number.isFinite(original) &&
    original > selling &&
    selling > 0
  );
}
