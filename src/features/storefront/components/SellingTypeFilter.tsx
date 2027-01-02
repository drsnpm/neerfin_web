"use client";

import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, SlidersHorizontal } from "lucide-react";

import {
  SELLING_TYPE_OPTIONS,
  parseSellingType,
  type SellingType,
} from "@/lib/selling-type";

export default function SellingTypeFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const filterRef = useRef<HTMLDetailsElement>(null);
  const sellingType = parseSellingType(searchParams.get("sellingType"));

  useEffect(() => {
    function closeOnOutsideClick(event: PointerEvent) {
      const filter = filterRef.current;

      if (
        filter?.open &&
        event.target instanceof Node &&
        !filter.contains(event.target)
      ) {
        filter.open = false;
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
    };
  }, []);

  function selectSellingType(nextSellingType?: SellingType) {
    const params = new URLSearchParams(searchParams.toString());

    if (nextSellingType) {
      params.set("sellingType", nextSellingType);
    } else {
      params.delete("sellingType");
    }

    const query = params.toString();
    router.push(query ? `/?${query}` : "/", { scroll: false });
    if (filterRef.current) {
      filterRef.current.open = false;
    }
  }

  return (
    <details
      ref={filterRef}
      className={`selling-type-filter${sellingType ? " active" : ""}`}
    >
      <summary aria-label="Filter products by selling type">
        <SlidersHorizontal size={17} aria-hidden="true" />
        <span>Filter</span>
        <ChevronDown size={14} aria-hidden="true" />
      </summary>
      <div className="selling-type-filter-menu">
        <p>Selling type</p>
        <button
          type="button"
          aria-pressed={!sellingType}
          onClick={() => selectSellingType()}
        >
          All types
        </button>
        {SELLING_TYPE_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={sellingType === option.value}
            onClick={() => selectSellingType(option.value)}
          >
            {option.shortLabel}
          </button>
        ))}
      </div>
    </details>
  );
}
