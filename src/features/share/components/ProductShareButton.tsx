"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Check, Copy, Share2, X } from "lucide-react";

import {
  buildProductShareText,
  buildProductShareUrl,
  copyToClipboard,
  getSocialShareUrls,
  type ShareProductPayload,
} from "../utils/share-product";
import "./share.css";

interface ProductShareButtonProps extends ShareProductPayload {
  variant?: "icon" | "pill";
  className?: string;
}

export default function ProductShareButton({
  productId,
  productName,
  sellingPrice,
  originalPrice,
  unitSuffix,
  variant = "icon",
  className = "",
}: ProductShareButtonProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleOutsideClick(event: PointerEvent) {
      if (
        wrapperRef.current &&
        event.target instanceof Node &&
        !wrapperRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const url = buildProductShareUrl(productId);
  const text = buildProductShareText({
    productId,
    productName,
    sellingPrice,
    originalPrice,
    unitSuffix,
  });
  const socialUrls = getSocialShareUrls(url, text);

  async function handleShareClick(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `${productName} | Neerfin`,
          text,
          url,
        });
        return;
      } catch (err) {
        // Ignore user cancel; fall back to popover only on non-abort errors.
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
      }
    }

    setCopied(false);
    setOpen((current) => !current);
  }

  async function handleCopy(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    const ok = await copyToClipboard(url);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div
      ref={wrapperRef}
      className={`share-wrapper${className ? ` ${className}` : ""}`}
      onClick={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        className={`share-btn share-btn-${variant}`}
        aria-label={`Share ${productName}`}
        aria-expanded={open}
        title="Share product"
        onClick={(event) => void handleShareClick(event)}
      >
        <Share2 size={variant === "icon" ? 17 : 16} aria-hidden="true" />
        {variant === "pill" && <span>Share</span>}
      </button>

      {open && (
        <div
          className="share-popover"
          role="dialog"
          aria-label={`Share ${productName}`}
        >
          <div className="share-popover-header">
            <strong>Share product</strong>
            <button
              type="button"
              className="share-popover-close"
              aria-label="Close share menu"
              onClick={() => setOpen(false)}
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>

          <div className="share-popover-links">
            <a
              href={socialUrls.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="share-channel share-whatsapp"
              onClick={() => setOpen(false)}
            >
              WhatsApp
            </a>
            <a
              href={socialUrls.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="share-channel share-facebook"
              onClick={() => setOpen(false)}
            >
              Facebook
            </a>
            <a
              href={socialUrls.x}
              target="_blank"
              rel="noopener noreferrer"
              className="share-channel share-x"
              onClick={() => setOpen(false)}
            >
              X (Twitter)
            </a>
          </div>

          <button
            type="button"
            className={`share-copy-btn${copied ? " is-copied" : ""}`}
            onClick={(event) => void handleCopy(event)}
          >
            {copied ? (
              <>
                <Check size={15} aria-hidden="true" />
                <span>Link copied!</span>
              </>
            ) : (
              <>
                <Copy size={15} aria-hidden="true" />
                <span>Copy product link</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
