
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import {
  createProduct,
  uploadProductImage,
  updateProduct,
} from "../services/product.service";

import {
  SELLING_TYPE_OPTIONS,
  isWeightBased,
} from "@/lib/selling-type";
import type {
  Product,
  ProductFormData,
  ProductCategoryOption,
  CuttingTypeOption,
  SellingType,
  ProductImageRequest,
  ProductCuttingOptionRequest,
} from "../types/product.types";

interface ProductFormProps {
  product?: Product;
}

interface ImageFormItem {
  imageUrl: string;
  isPrimary: boolean;
}

interface CuttingFormItem {
  cuttingTypeId: string;
  additionalPrice: string;
}

function extractItems<T>(
  data: unknown,
  keys: string[]
): T[] {
  if (Array.isArray(data)) {
    return data as T[];
  }

  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;

    for (const key of keys) {
      if (Array.isArray(record[key])) {
        return record[key] as T[];
      }
    }
  }

  return [];
}

function isValidMoney(
  value: string,
  allowZero: boolean
): boolean {
  if (!value.trim()) return false;

  if (!/^\d{1,10}(\.\d{1,2})?$/.test(value)) {
    return false;
  }

  const amount = Number(value);

  if (!Number.isFinite(amount)) return false;

  return allowZero ? amount >= 0 : amount > 0;
}

function isValidWeight(value: string): boolean {
  if (!/^\d+$/.test(value.trim())) {
    return false;
  }

  const weight = Number(value);

  return Number.isSafeInteger(weight) && weight > 0;
}

export default function ProductForm({
  product,
}: ProductFormProps) {
  const router = useRouter();
  const isEdit = Boolean(product);

  const [categories, setCategories] = useState<
    ProductCategoryOption[]
  >([]);

  const [cuttingTypes, setCuttingTypes] = useState<
    CuttingTypeOption[]
  >([]);

  // Basic information
  const [categoryId, setCategoryId] = useState(
    product ? String(product.categoryId) : ""
  );

  const [name, setName] = useState(product?.name ?? "");

  const [description, setDescription] = useState(
    product?.description ?? ""
  );

  // Selling information
  const [sellingType, setSellingType] = useState<SellingType>(
    product?.sellingType ?? "WEIGHT"
  );

  const [pricePerKg, setPricePerKg] = useState(
    product?.pricePerKg != null
      ? String(product.pricePerKg)
      : ""
  );

  const [originalPricePerKg, setOriginalPricePerKg] = useState(
    product?.originalPricePerKg != null
      ? String(product.originalPricePerKg)
      : ""
  );

  // Configurable order weight rules for weight-based products, in grams (no hardcoded defaults).
  const [minOrderWeightGrams, setMinOrderWeightGrams] =
    useState(
      product?.minOrderWeightGrams != null
        ? String(product.minOrderWeightGrams)
        : ""
    );

  const [weightIncrementGrams, setWeightIncrementGrams] =
    useState(
      product?.weightIncrementGrams != null
        ? String(product.weightIncrementGrams)
        : ""
    );

  const [pricePerFish, setPricePerFish] = useState(
    product?.pricePerFish != null
      ? String(product.pricePerFish)
      : ""
  );

  const [originalPricePerFish, setOriginalPricePerFish] = useState(
    product?.originalPricePerFish != null
      ? String(product.originalPricePerFish)
      : ""
  );

  // Approximate weight range for whole fish, in grams.
  const [minFishWeightGrams, setMinFishWeightGrams] =
    useState(
      product?.minFishWeightGrams != null
        ? String(product.minFishWeightGrams)
        : ""
    );

  const [maxFishWeightGrams, setMaxFishWeightGrams] =
    useState(
      product?.maxFishWeightGrams != null
        ? String(product.maxFishWeightGrams)
        : ""
    );

  // Product images
  const [images, setImages] = useState<ImageFormItem[]>(
    product?.images?.map((image) => ({
      imageUrl: image.imageUrl,
      isPrimary: image.isPrimary,
    })) ?? [
      {
        imageUrl: "",
        isPrimary: true,
      },
    ]
  );

  // Cutting options
  const [cuttingOptions, setCuttingOptions] = useState<
    CuttingFormItem[]
  >(
    product?.cuttingOptions
      ?.filter((option) => option.isActive)
      .map((option) => ({
        cuttingTypeId: String(option.cuttingTypeId),
        additionalPrice: String(option.additionalPrice),
      })) ?? []
  );

  // Form state
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImageIndex, setUploadingImageIndex] =
    useState<number | null>(null);
  const [error, setError] = useState("");

  // Load active categories and cutting types.
  useEffect(() => {
    let cancelled = false;

    async function loadOptions() {
      setLoadingOptions(true);
      setError("");

      try {
        const [categoryResponse, cuttingResponse] =
          await Promise.all([
            fetch("/api/admin/categories?page=0&size=100", {
              cache: "no-store",
            }),

            fetch("/api/admin/cutting-types?activeOnly=true&page=0&size=100", {
              cache: "no-store",
            }),
          ]);

        if (!categoryResponse.ok) {
          throw new Error("Unable to load categories.");
        }

        if (!cuttingResponse.ok) {
          throw new Error("Unable to load cutting types.");
        }

        const categoryData: unknown =
          await categoryResponse.json();

        const cuttingData: unknown =
          await cuttingResponse.json();

        const categoryItems =
          extractItems<ProductCategoryOption>(
            categoryData,
            ["categories", "content", "items"]
          );

        const activeCategories = categoryItems.filter(
          (item) =>
            item.isActive !== false &&
            item.active !== false
        );

        const activeCuttingTypes =
          extractItems<CuttingTypeOption>(
            cuttingData,
            ["cuttingTypes", "content", "items"]
          ).filter(
            (item) =>
              item.isActive !== false &&
              item.active !== false
          );

        // Preserve existing inactive cutting types.
        const existingInactiveTypes: CuttingTypeOption[] =
          product?.cuttingOptions
            ?.filter(
              (option) =>
                option.isActive &&
                !option.cuttingTypeActive
            )
            .map((option) => ({
              id: option.cuttingTypeId,
              name: option.cuttingTypeName,
              isActive: false,
            })) ?? [];

        const cuttingTypeMap = new Map<
          number,
          CuttingTypeOption
        >();

        [
          ...activeCuttingTypes,
          ...existingInactiveTypes,
        ].forEach((item) => {
          cuttingTypeMap.set(item.id, item);
        });

        if (!cancelled) {
          setCategories(activeCategories);

          setCuttingTypes(
            Array.from(cuttingTypeMap.values())
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load form options."
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingOptions(false);
        }
      }
    }

    loadOptions();

    return () => {
      cancelled = true;
    };
  }, [product]);

  // Image handlers
  function addImage() {
    setImages((current) => [
      ...current,
      {
        imageUrl: "",
        isPrimary: current.length === 0,
      },
    ]);
  }

  function removeImage(index: number) {
    setImages((current) => {
      const updated = current.filter(
        (_, currentIndex) => currentIndex !== index
      );

      if (
        updated.length > 0 &&
        !updated.some((image) => image.isPrimary)
      ) {
        updated[0] = {
          ...updated[0],
          isPrimary: true,
        };
      }

      return updated;
    });
  }

  function setPrimaryImage(index: number) {
    setImages((current) =>
      current.map((image, currentIndex) => ({
        ...image,
        isPrimary: currentIndex === index,
      }))
    );
  }

  async function handleImageUpload(index: number, file: File) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPEG, PNG, or WebP image.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Product images cannot exceed 10 MB.");
      return;
    }

    setError("");
    setUploadingImageIndex(index);

    try {
      const imageUrl = await uploadProductImage(file);
      setImages((current) =>
        current.map((image, currentIndex) =>
          currentIndex === index ? { ...image, imageUrl } : image
        )
      );
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Unable to upload product image."
      );
    } finally {
      setUploadingImageIndex(null);
    }
  }

  // Cutting option handlers
  function addCuttingOption() {
    setCuttingOptions((current) => [
      ...current,
      {
        cuttingTypeId: "",
        additionalPrice: "0",
      },
    ]);
  }

  function removeCuttingOption(index: number) {
    setCuttingOptions((current) =>
      current.filter(
        (_, currentIndex) => currentIndex !== index
      )
    );
  }

  // Form validation
  function validateForm(): string | null {
    if (
      !categoryId ||
      !Number.isInteger(Number(categoryId)) ||
      Number(categoryId) <= 0
    ) {
      return "Please select a valid category.";
    }

    if (!name.trim()) {
      return "Product name is required.";
    }

    if (name.trim().length > 150) {
      return "Product name cannot exceed 150 characters.";
    }

    if (description.length > 5000) {
      return "Description cannot exceed 5000 characters.";
    }

    if (isWeightBased(sellingType)) {
      if (!isValidMoney(pricePerKg, false)) {
        return "Enter a valid price per kg.";
      }

      if (originalPricePerKg.trim()) {
        if (!isValidMoney(originalPricePerKg, false)) {
          return "Enter a valid original (MRP) price per kg.";
        }
        if (Number(originalPricePerKg) < Number(pricePerKg)) {
          return "Original price per kg must be greater than or equal to the selling price.";
        }
      }

      if (!isValidWeight(minOrderWeightGrams)) {
        return "Enter a valid minimum order weight in grams (positive whole number).";
      }

      if (!isValidWeight(weightIncrementGrams)) {
        return "Enter a valid weight increment in grams (positive whole number).";
      }
    }

    if (sellingType === "WHOLE_FISH") {
      if (!isValidMoney(pricePerFish, false)) {
        return "Enter a valid price per fish.";
      }

      if (originalPricePerFish.trim()) {
        if (!isValidMoney(originalPricePerFish, false)) {
          return "Enter a valid original (MRP) price per fish.";
        }
        if (Number(originalPricePerFish) < Number(pricePerFish)) {
          return "Original price per fish must be greater than or equal to the selling price.";
        }
      }

      if (!isValidWeight(minFishWeightGrams)) {
        return "Enter a valid minimum fish weight in grams.";
      }

      if (!isValidWeight(maxFishWeightGrams)) {
        return "Enter a valid maximum fish weight in grams.";
      }

      if (
        Number(maxFishWeightGrams) <
        Number(minFishWeightGrams)
      ) {
        return "Maximum fish weight must be greater than or equal to minimum fish weight.";
      }
    }

    // Image validation
    if (images.length === 0) {
      return "Add at least one product image.";
    }

    if (
      images.some(
        (image) => !image.imageUrl.trim()
      )
    ) {
      return "Every image must have an image URL.";
    }

    if (
      images.some(
        (image) =>
          image.imageUrl.trim().length > 1000 ||
          !/^https?:\/\/\S+$/i.test(
            image.imageUrl.trim()
          )
      )
    ) {
      return "Enter valid HTTP or HTTPS image URLs (maximum 1000 characters).";
    }

    const primaryImageCount = images.filter(
      (image) => image.isPrimary
    ).length;

    if (primaryImageCount !== 1) {
      return "Exactly one image must be selected as primary.";
    }

    // Cutting option validation
    const selectedIds = cuttingOptions.map(
      (option) => option.cuttingTypeId
    );

    if (selectedIds.some((id) => !id)) {
      return "Select a cutting type for every cutting option.";
    }

    if (
      selectedIds.some(
        (id) =>
          !Number.isInteger(Number(id)) ||
          Number(id) <= 0
      )
    ) {
      return "Select valid cutting types.";
    }

    if (
      new Set(selectedIds).size !== selectedIds.length
    ) {
      return "A cutting type cannot be selected more than once.";
    }

    if (
      cuttingOptions.some(
        (option) =>
          !isValidMoney(option.additionalPrice, true)
      )
    ) {
      return "Enter a valid additional price for every cutting option.";
    }

    return null;
  }

  // Submit create/update request
  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    const imagePayload: ProductImageRequest[] =
      images.map((image, index) => ({
        imageUrl: image.imageUrl.trim(),
        isPrimary: image.isPrimary,
        displayOrder: index,
      }));

    const cuttingPayload: ProductCuttingOptionRequest[] =
      cuttingOptions.map((option, index) => ({
        cuttingTypeId: Number(option.cuttingTypeId),
        additionalPrice: Number(option.additionalPrice),
        displayOrder: index,
      }));

    const payload: ProductFormData = {
      categoryId: Number(categoryId),
      name: name.trim(),
      description: description.trim(),
      sellingType,

      pricePerKg: isWeightBased(sellingType)
        ? Number(pricePerKg)
        : null,

      originalPricePerKg:
        isWeightBased(sellingType) &&
        originalPricePerKg.trim() &&
        Number(originalPricePerKg) > Number(pricePerKg)
          ? Number(originalPricePerKg)
          : null,

      minOrderWeightGrams: isWeightBased(sellingType)
        ? Number(minOrderWeightGrams)
        : null,

      weightIncrementGrams: isWeightBased(sellingType)
        ? Number(weightIncrementGrams)
        : null,

      pricePerFish:
        sellingType === "WHOLE_FISH"
          ? Number(pricePerFish)
          : null,

      originalPricePerFish:
        sellingType === "WHOLE_FISH" &&
        originalPricePerFish.trim() &&
        Number(originalPricePerFish) > Number(pricePerFish)
          ? Number(originalPricePerFish)
          : null,

      minFishWeightGrams:
        sellingType === "WHOLE_FISH"
          ? Number(minFishWeightGrams)
          : null,

      maxFishWeightGrams:
        sellingType === "WHOLE_FISH"
          ? Number(maxFishWeightGrams)
          : null,

      images: imagePayload,
      cuttingOptions: cuttingPayload,
    };

    setSubmitting(true);

    try {
      if (product) {
        await updateProduct(product.id, payload);

        router.push(`/admin/products/${product.id}`);
      } else {
        const createdProduct = await createProduct(payload);

        router.push(
          `/admin/products/${createdProduct.id}`
        );
      }

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save product."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingOptions) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
        Loading categories and cutting types...
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Basic Information */}
      <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-5">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Basic Information
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Enter the basic details of your product.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor="product-name"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Product Name *
            </label>

            <input
              id="product-name"
              type="text"
              required
              maxLength={150}
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              placeholder="Enter product name"
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label
              htmlFor="product-category"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Category *
            </label>

            <select
              id="product-category"
              required
              value={categoryId}
              onChange={(event) =>
                setCategoryId(event.target.value)
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
            >
              <option value="">
                Select category
              </option>

              {categories.map((category) => (
                <option
                  key={category.id}
                  value={category.id}
                >
                  {category.name}
                </option>
              ))}
            </select>

            {categories.length === 0 && (
              <p className="mt-1 text-xs text-amber-600">
                No active categories found. Add or activate a category first.
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="product-description"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Description
          </label>

          <textarea
            id="product-description"
            rows={4}
            maxLength={5000}
            value={description}
            onChange={(event) =>
              setDescription(event.target.value)
            }
            placeholder="Enter product description"
            className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
          />

          <p className="mt-1 text-right text-xs text-gray-400">
            {description.length}/5000
          </p>
        </div>
      </section>

      {/* Selling Information */}
      <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-5">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Selling Information
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Choose how this product will be sold.
          </p>
        </div>

        <div>
          <label
            htmlFor="selling-type"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Selling Type *
          </label>

          <select
            id="selling-type"
            value={sellingType}
            disabled={isEdit}
            onChange={(event) => {
              const value =
                event.target.value as SellingType;

              setSellingType(value);
              setPricePerKg("");
              setOriginalPricePerKg("");
              setMinOrderWeightGrams("");
              setWeightIncrementGrams("");
              setPricePerFish("");
              setOriginalPricePerFish("");
              setMinFishWeightGrams("");
              setMaxFishWeightGrams("");
            }}
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 disabled:cursor-not-allowed disabled:bg-gray-100 md:max-w-md"
          >
            {SELLING_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {isEdit && (
            <p className="mt-1 text-xs text-gray-500">
              Selling type cannot be changed after product creation.
            </p>
          )}
        </div>

        {isWeightBased(sellingType) && (
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="price-per-kg"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  {sellingType === "PROCESSED_WEIGHT"
                    ? "Selling Price Per Kg — After Processing (₹) *"
                    : "Selling Price Per Kg — Before Processing (₹) *"}
                </label>

                <input
                  id="price-per-kg"
                  type="number"
                  required
                  min="0.01"
                  max="9999999999.99"
                  step="0.01"
                  value={pricePerKg}
                  onChange={(event) =>
                    setPricePerKg(event.target.value)
                  }
                  placeholder="Enter selling price per kg"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label
                  htmlFor="original-price-per-kg"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Original Price / MRP Per Kg (₹) — Optional
                </label>

                <input
                  id="original-price-per-kg"
                  type="number"
                  min="0.01"
                  max="9999999999.99"
                  step="0.01"
                  value={originalPricePerKg}
                  onChange={(event) =>
                    setOriginalPricePerKg(event.target.value)
                  }
                  placeholder="Leave blank for no discount"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
                />
                {isValidMoney(pricePerKg, false) &&
                  isValidMoney(originalPricePerKg, false) &&
                  Number(originalPricePerKg) > Number(pricePerKg) && (
                    <p className="mt-1 text-xs font-medium text-emerald-700">
                      Shows as <s>₹{Number(originalPricePerKg).toLocaleString("en-IN")}</s>{" "}
                      ₹{Number(pricePerKg).toLocaleString("en-IN")} (
                      {Math.round(
                        ((Number(originalPricePerKg) - Number(pricePerKg)) /
                          Number(originalPricePerKg)) *
                          100
                      )}
                      % OFF)
                    </p>
                  )}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="min-order-weight"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Minimum Order Weight (grams) *
                </label>

                <input
                  id="min-order-weight"
                  type="number"
                  required
                  min="1"
                  step="1"
                  value={minOrderWeightGrams}
                  onChange={(event) =>
                    setMinOrderWeightGrams(event.target.value)
                  }
                  placeholder="Enter minimum weight in grams"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label
                  htmlFor="weight-increment"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Weight Increment (grams) *
                </label>

                <input
                  id="weight-increment"
                  type="number"
                  required
                  min="1"
                  step="1"
                  value={weightIncrementGrams}
                  onChange={(event) =>
                    setWeightIncrementGrams(event.target.value)
                  }
                  placeholder="Enter weight increment in grams"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {isValidMoney(pricePerKg, false) &&
              isValidWeight(minOrderWeightGrams) &&
              isValidWeight(weightIncrementGrams) && (
                <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
                  <span className="font-semibold">
                    Customer order preview:
                  </span>
                  <p className="mt-1">
                    Allowed quantities:{" "}
                    {[0, 1, 2]
                      .map((step) =>
                        `${(
                          Number(minOrderWeightGrams) +
                          step * Number(weightIncrementGrams)
                        ).toLocaleString("en-IN")} g`
                      )
                      .join(", ")}
                    ... · Starting price: ₹
                    {(
                      (Number(pricePerKg) *
                        Number(minOrderWeightGrams)) /
                      1000
                    ).toLocaleString("en-IN", {
                      maximumFractionDigits: 2,
                    })}{" "}
                    for {Number(minOrderWeightGrams).toLocaleString("en-IN")} g
                  </p>
                </div>
              )}
          </div>
        )}

        {sellingType === "WHOLE_FISH" && (
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="price-per-fish"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Selling Price Per Fish (₹) *
                </label>

                <input
                  id="price-per-fish"
                  type="number"
                  required
                  min="0.01"
                  max="9999999999.99"
                  step="0.01"
                  value={pricePerFish}
                  onChange={(event) =>
                    setPricePerFish(event.target.value)
                  }
                  placeholder="Enter selling price per fish"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label
                  htmlFor="original-price-per-fish"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Original Price / MRP Per Fish (₹) — Optional
                </label>

                <input
                  id="original-price-per-fish"
                  type="number"
                  min="0.01"
                  max="9999999999.99"
                  step="0.01"
                  value={originalPricePerFish}
                  onChange={(event) =>
                    setOriginalPricePerFish(event.target.value)
                  }
                  placeholder="Leave blank for no discount"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
                />
                {isValidMoney(pricePerFish, false) &&
                  isValidMoney(originalPricePerFish, false) &&
                  Number(originalPricePerFish) > Number(pricePerFish) && (
                    <p className="mt-1 text-xs font-medium text-emerald-700">
                      Shows as <s>₹{Number(originalPricePerFish).toLocaleString("en-IN")}</s>{" "}
                      ₹{Number(pricePerFish).toLocaleString("en-IN")} (
                      {Math.round(
                        ((Number(originalPricePerFish) - Number(pricePerFish)) /
                          Number(originalPricePerFish)) *
                          100
                      )}
                      % OFF)
                    </p>
                  )}
              </div>
            </div>

            <div>
              <div>
                <h3 className="text-sm font-semibold text-gray-800">
                  Approximate Fish Weight
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Specify the approximate weight range of one fish.
                  The actual weight may vary slightly.
                </p>
              </div>

              <div className="mt-3 grid gap-4 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="min-fish-weight"
                    className="mb-1 block text-sm font-medium text-gray-700"
                  >
                    Minimum Weight (grams) *
                  </label>

                  <input
                    id="min-fish-weight"
                    type="number"
                    required
                    min="1"
                    step="1"
                    value={minFishWeightGrams}
                    onChange={(event) =>
                      setMinFishWeightGrams(
                        event.target.value
                      )
                    }
                    placeholder="Example: 500"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="max-fish-weight"
                    className="mb-1 block text-sm font-medium text-gray-700"
                  >
                    Maximum Weight (grams) *
                  </label>

                  <input
                    id="max-fish-weight"
                    type="number"
                    required
                    min="1"
                    step="1"
                    value={maxFishWeightGrams}
                    onChange={(event) =>
                      setMaxFishWeightGrams(
                        event.target.value
                      )
                    }
                    placeholder="Example: 700"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {isValidWeight(minFishWeightGrams) &&
                isValidWeight(maxFishWeightGrams) &&
                Number(maxFishWeightGrams) >=
                  Number(minFishWeightGrams) && (
                  <div className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
                    <span className="font-semibold">
                      Customer display preview:
                    </span>

                    <p className="mt-1">
                      Approx. {Number(minFishWeightGrams).toLocaleString("en-IN")}–
                      {Number(maxFishWeightGrams).toLocaleString("en-IN")} g per fish
                    </p>
                  </div>
                )}
            </div>
          </div>
        )}
      </section>

      {/* Product Images */}
      <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Product Images
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Upload images from your device or enter an image URL, then select one primary image.
            </p>
          </div>

          <button
            type="button"
            onClick={addImage}
            disabled={uploadingImageIndex !== null}
            className="rounded-lg border border-emerald-600 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
          >
            + Add Image
          </button>
        </div>

        {images.map((image, index) => (
          <div
            key={index}
            className="grid gap-3 rounded-lg border border-gray-100 p-4 md:grid-cols-[1fr_auto_auto]"
          >
            <div>
              <label
                htmlFor={`image-url-${index}`}
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Image URL *
              </label>

              <input
                id={`image-url-${index}`}
                type="url"
                required
                maxLength={1000}
                value={image.imageUrl}
                disabled={uploadingImageIndex === index}
                onChange={(event) =>
                  setImages((current) =>
                    current.map((item, currentIndex) =>
                      currentIndex === index
                        ? {
                            ...item,
                            imageUrl: event.target.value,
                          }
                        : item
                    )
                  )
                }
                placeholder="https://example.com/fish-image.jpg"
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
              />

              <label
                htmlFor={`image-file-${index}`}
                className="mt-3 block text-sm font-medium text-gray-700"
              >
                Upload from device
              </label>
              <input
                id={`image-file-${index}`}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={uploadingImageIndex !== null}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (file) void handleImageUpload(index, file);
                }}
                className="mt-1 block w-full text-sm text-gray-600 file:mr-3 file:rounded-md file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:font-medium file:text-emerald-700 hover:file:bg-emerald-100 disabled:opacity-50"
              />
              {uploadingImageIndex === index && (
                <p role="status" className="mt-1 text-xs text-gray-500">
                  Uploading image...
                </p>
              )}

              {image.imageUrl.trim() && (
                <div className="mt-2">
                  <img
                    src={image.imageUrl}
                    alt={`Product image ${index + 1}`}
                    className="h-20 w-24 rounded-lg border object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                    onLoad={(event) => {
                      event.currentTarget.style.display = "block";
                    }}
                  />
                </div>
              )}
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="radio"
                name="primary-product-image"
                checked={image.isPrimary}
                disabled={uploadingImageIndex !== null}
                onChange={() => setPrimaryImage(index)}
                className="h-4 w-4 accent-emerald-600"
              />

              Primary
            </label>

            <button
              type="button"
              disabled={images.length === 1 || uploadingImageIndex !== null}
              onClick={() => removeImage(index)}
              className="self-start text-sm font-medium text-red-600 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Remove
            </button>
          </div>
        ))}
      </section>

      {/* Cutting Options */}
      <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Cutting Options
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Configure the cutting types available for this product.
            </p>
          </div>

          <button
            type="button"
            onClick={addCuttingOption}
            className="rounded-lg border border-emerald-600 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
          >
            + Add Cutting Option
          </button>
        </div>

        {cuttingOptions.length === 0 && (
          <div className="rounded-lg bg-gray-50 p-5 text-center text-sm text-gray-500">
            No cutting options added.
          </div>
        )}

        {cuttingOptions.map((option, index) => (
          <div
            key={index}
            className="grid gap-3 rounded-lg border border-gray-100 p-4 md:grid-cols-[1fr_1fr_auto]"
          >
            <div>
              <label
                htmlFor={`cutting-type-${index}`}
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Cutting Type *
              </label>

              <select
                id={`cutting-type-${index}`}
                required
                value={option.cuttingTypeId}
                onChange={(event) =>
                  setCuttingOptions((current) =>
                    current.map((item, currentIndex) =>
                      currentIndex === index
                        ? {
                            ...item,
                            cuttingTypeId: event.target.value,
                          }
                        : item
                    )
                  )
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
              >
                <option value="">
                  Select cutting type
                </option>

                {cuttingTypes.map((type) => {
                  const isExisting =
                    product?.cuttingOptions.some(
                      (existing) =>
                        existing.cuttingTypeId === type.id
                    ) ?? false;

                  return (
                    <option
                      key={type.id}
                      value={type.id}
                      disabled={
                        type.isActive === false &&
                        !isExisting
                      }
                    >
                      {type.name}
                      {type.isActive === false
                        ? " (Inactive)"
                        : ""}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label
                htmlFor={`cutting-price-${index}`}
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Additional Price (₹) *
              </label>

              <input
                id={`cutting-price-${index}`}
                type="number"
                required
                min="0"
                max="9999999999.99"
                step="0.01"
                value={option.additionalPrice}
                onChange={(event) =>
                  setCuttingOptions((current) =>
                    current.map((item, currentIndex) =>
                      currentIndex === index
                        ? {
                            ...item,
                            additionalPrice: event.target.value,
                          }
                        : item
                    )
                  )
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <button
              type="button"
              onClick={() => removeCuttingOption(index)}
              className="self-end pb-2 text-sm font-medium text-red-600 hover:text-red-700"
            >
              Remove
            </button>
          </div>
        ))}
      </section>

      {/* Form Actions */}
      <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
        <button
          type="button"
          disabled={submitting}
          onClick={() => router.back()}
          className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={
            submitting ||
            categories.length === 0
          }
          className="rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting
            ? "Saving..."
            : isEdit
              ? "Update Product"
              : "Create Product"}
        </button>
      </div>
    </form>
  );
}
