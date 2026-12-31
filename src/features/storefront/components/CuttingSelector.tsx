"use client";

import { useEffect, useRef } from "react";

import type { CuttingOption } from "../types/storefront.types";

interface Props {
  options: CuttingOption[];
  value: number | null;
  onChange: (id: number) => void;
  disabled?: boolean;
}

export default function CuttingSelector({
  options,
  value,
  onChange,
  disabled,
}: Props) {
  const fieldRef = useRef<HTMLDetailsElement>(null);
  const selectedOption = options.find((option) => option.id === value);

  useEffect(() => {
    function closeOnOutsideClick(event: PointerEvent) {
      const field = fieldRef.current;

      if (
        field &&
        event.target instanceof Node &&
        !field.contains(event.target)
      ) {
        field.open = false;
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () =>
      document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, []);

  return (
    <details
      ref={fieldRef}
      className="product-card-cutting-field cart-line-cutting-field"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          if (fieldRef.current) {
            fieldRef.current.open = false;
            fieldRef.current.querySelector("summary")?.focus();
          }
        }
      }}
    >
      <summary
        aria-disabled={disabled || options.length === 0}
        onClick={(event) => {
          if (disabled || options.length === 0) {
            event.preventDefault();
          }
        }}
      >
        <span className="product-card-cutting-label">Cutting option</span>
        <span className="product-card-cutting-value">
          {selectedOption?.cuttingTypeName ?? "Select cutting option"}
        </span>
        <span className="product-card-cutting-chevron" aria-hidden="true">
          ▾
        </span>
      </summary>
      <div className="product-card-cutting-options" aria-label="Cutting options">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            className={option.id === value ? "selected" : ""}
            aria-pressed={option.id === value}
            disabled={disabled}
            onClick={() => {
              onChange(option.id);
              if (fieldRef.current) {
                fieldRef.current.open = false;
              }
            }}
          >
            {option.cuttingTypeName}
            {Number(option.additionalPrice) > 0
              ? ` (+₹${Number(option.additionalPrice).toLocaleString("en-IN")})`
              : ""}
          </button>
        ))}
      </div>
    </details>
  );
}