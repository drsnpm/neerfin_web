export type SellingType = "WHOLE_FISH" | "WEIGHT" | "PROCESSED_WEIGHT";

export interface SellingTypeMeta {
  value: SellingType;
  label: string;
  shortLabel: string;
  processingNote: string;
  isWeightBased: boolean;
  requiresCuttingOption: boolean;
  unitLabel: string;
  quantityUnit: "FISH" | "GRAM";
}

export const SELLING_TYPE_META: Record<SellingType, SellingTypeMeta> = {
  WHOLE_FISH: {
    value: "WHOLE_FISH",
    label: "Whole Fish – Per Fish",
    shortLabel: "Per Fish",
    processingNote: "Whole fish priced per piece",
    isWeightBased: false,
    requiresCuttingOption: true,
    unitLabel: "fish",
    quantityUnit: "FISH",
  },
  WEIGHT: {
    value: "WEIGHT",
    label: "Whole Fish – Per KG (Before Processing)",
    shortLabel: "Before Processing (KG)",
    processingNote: "Before processing weight",
    isWeightBased: true,
    requiresCuttingOption: true,
    unitLabel: "g",
    quantityUnit: "GRAM",
  },
  PROCESSED_WEIGHT: {
    value: "PROCESSED_WEIGHT",
    label: "Processed Fish – Per KG (After Processing)",
    shortLabel: "After Processing (KG)",
    processingNote: "After processing net weight",
    isWeightBased: true,
    requiresCuttingOption: false,
    unitLabel: "g",
    quantityUnit: "GRAM",
  },
};

export const SELLING_TYPE_OPTIONS: SellingTypeMeta[] = [
  SELLING_TYPE_META.WHOLE_FISH,
  SELLING_TYPE_META.WEIGHT,
  SELLING_TYPE_META.PROCESSED_WEIGHT,
];

export function isWeightBased(sellingType: SellingType): boolean {
  return SELLING_TYPE_META[sellingType].isWeightBased;
}

export function requiresCuttingOption(sellingType: SellingType): boolean {
  return SELLING_TYPE_META[sellingType].requiresCuttingOption;
}

export function getSellingTypeLabel(sellingType: SellingType): string {
  return SELLING_TYPE_META[sellingType].label;
}

export function getSellingTypeShortLabel(sellingType: SellingType): string {
  return SELLING_TYPE_META[sellingType].shortLabel;
}

export function getSellingTypeUnit(sellingType: SellingType): string {
  return SELLING_TYPE_META[sellingType].unitLabel;
}

export function parseSellingType(value?: string | null): SellingType | undefined {
  if (value === "WHOLE_FISH" || value === "WEIGHT" || value === "PROCESSED_WEIGHT") {
    return value;
  }
  return undefined;
}

export function calculateEstimatedPrice(
  sellingType: SellingType,
  basePrice: number | string | null | undefined,
  cuttingAdditionalPrice: number | string | null | undefined,
  quantity: number
): number {
  const effectiveUnit =
    Number(basePrice ?? 0) + Number(cuttingAdditionalPrice ?? 0);
  if (isWeightBased(sellingType)) {
    return Math.round(((effectiveUnit * quantity) / 1000) * 100) / 100;
  }
  return Math.round(effectiveUnit * quantity * 100) / 100;
}
