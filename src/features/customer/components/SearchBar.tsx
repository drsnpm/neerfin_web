"use client";

import { Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

export default function SearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const search = searchParams.get("q") ?? "";
  const searchParamsValue = searchParams.toString();
  const inputRef = useRef<HTMLInputElement>(null);
  const searchTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (inputRef.current && inputRef.current.value !== search) {
      inputRef.current.value = search;
    }

    if (searchTimerRef.current !== null) {
      window.clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
  }, [search, searchParamsValue]);

  useEffect(() => {
    return () => {
      if (searchTimerRef.current !== null) {
        window.clearTimeout(searchTimerRef.current);
      }
    };
  }, []);

  function updateSearch(value: string) {
    const trimmedQuery = value.trim();
    if (searchTimerRef.current !== null) {
      window.clearTimeout(searchTimerRef.current);
    }

    searchTimerRef.current = window.setTimeout(() => {
      searchTimerRef.current = null;
      const params = new URLSearchParams(searchParamsValue);
      if (trimmedQuery) {
        params.set("q", trimmedQuery);
      } else {
        params.delete("q");
      }

      const nextQuery = params.toString();
      router.replace(nextQuery ? `/?${nextQuery}` : "/", { scroll: false });
    }, 250);
  }

  return (
    <div className="customer-search">
      <Search size={18} aria-hidden="true" />
      <input
        ref={inputRef}
        type="search"
        defaultValue={search}
        onChange={(event) => updateSearch(event.target.value)}
        placeholder="Search fresh seafood..."
        aria-label="Search products"
      />
    </div>
  );
}