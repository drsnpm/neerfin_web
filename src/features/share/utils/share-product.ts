import { formatInr, hasActiveDiscount } from "@/features/pricing/utils/pricing";

export interface ShareProductPayload {
  productId: number;
  productName: string;
  sellingPrice?: number | string | null;
  originalPrice?: number | string | null;
  unitSuffix?: string;
}

export function buildProductShareUrl(productId: number): string {
  if (typeof window !== "undefined") {
    return `${window.location.origin}/products/${productId}`;
  }
  return `/products/${productId}`;
}

export function buildProductShareText(payload: ShareProductPayload): string {
  const priceText = payload.sellingPrice
    ? ` — ${formatInr(payload.sellingPrice)}${payload.unitSuffix ? ` ${payload.unitSuffix}` : ""}`
    : "";
  const discountText = hasActiveDiscount(payload.sellingPrice, payload.originalPrice)
    ? ` (MRP ${formatInr(payload.originalPrice)})`
    : "";

  return `Check out fresh ${payload.productName} on Neerfin${priceText}${discountText}!`;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to textarea copy below.
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function getSocialShareUrls(url: string, text: string) {
  const combined = `${text} ${url}`;
  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(combined)}`,
    x: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
  };
}
