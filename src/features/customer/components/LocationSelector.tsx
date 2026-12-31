"use client";

import { useEffect, useState } from "react";
import { ChevronDown, MapPin, X } from "lucide-react";
import { useCustomer } from "../context/CustomerProvider";
import { getCurrentLocation } from "../location/location.service";
import { checkDelivery } from "../services/customer.service";
import CustomerAddressSummary from "./CustomerAddressSummary";
import "../../customer/location/location.css";

function getDeliveryAvailability(
  available: unknown,
  message: string
): boolean | null {
  const normalizedMessage = message.toLowerCase();

  if (normalizedMessage.includes("delivery is not available")) {
    return false;
  }

  if (normalizedMessage.includes("delivery is available")) {
    return true;
  }

  if (typeof available === "boolean") {
    return available;
  }

  if (typeof available === "string") {
    const normalizedAvailability = available.trim().toLowerCase();

    if (["true", "yes", "available"].includes(normalizedAvailability)) {
      return true;
    }

    if (["false", "no", "unavailable"].includes(normalizedAvailability)) {
      return false;
    }
  }

  return null;
}

export default function LocationSelector() {
  const {
    customer,
    addresses,
    selectedAddress,
    selectAddress,
    openModal,
  } = useCustomer();

  const [open, setOpen] = useState(false);
  const [location, setLocation] = useState("");
  const [status, setStatus] = useState("");
  const [available, setAvailable] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!status) return;

    const timeout = window.setTimeout(() => setStatus(""), 5000);
    return () => window.clearTimeout(timeout);
  }, [status]);

  async function selectLocation(
    label: string,
    postalCode: string,
    addressId?: number
  ) {
    try {
      setLoading(true);
      setStatus("");
      selectAddress(addressId ?? null);
      setLocation(addressId ? "" : label);
      setOpen(false);

      const result = await checkDelivery(postalCode);

      setAvailable(
        getDeliveryAvailability(result.available, result.message)
      );
      setStatus(result.message);
    } catch (error) {
      setAvailable(null);
      setStatus(
        error instanceof Error
          ? error.message
          : "Unable to check delivery."
      );
    } finally {
      setLoading(false);
    }
  }

  async function useCurrentLocation() {
    try {
      setLoading(true);
      setOpen(false);
      setStatus("");

      const current = await getCurrentLocation();

      await selectLocation(
        current.city,
        current.postalCode
      );
    } catch (error) {
      setAvailable(null);
      setStatus(
        error instanceof Error
          ? error.message
          : "Unable to detect your location."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="location-selector">
      <button
        className="location-trigger"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <MapPin className="location-icon" size={19} aria-hidden="true" />

        <span className="location-text">
          <small>Deliver to</small>
          {loading ? (
            <strong>Checking...</strong>
          ) : selectedAddress ? (
            <CustomerAddressSummary address={selectedAddress} />
          ) : (
            <strong>{location || "Select location"}</strong>
          )}
        </span>

        <ChevronDown className="location-arrow" size={15} aria-hidden="true" />
      </button>

      {open && (
        <>
          <button
            className="location-dismiss"
            aria-label="Close location menu"
            onClick={() => setOpen(false)}
          />

          <div className="location-dropdown">
            <h3>Choose delivery location</h3>

            <button
              className="current-location-option"
              onClick={useCurrentLocation}
              disabled={loading}
            >
              <MapPin size={18} aria-hidden="true" />
              <div>
                <strong>Use current location</strong>
                <small>Detect your delivery address</small>
              </div>
            </button>

            <div className="location-divider" />

            <strong className="location-subheading">
              Saved addresses
            </strong>

            {!customer ? (
              <p className="location-empty">
                Sign in to access your saved addresses.
              </p>
            ) : addresses.length === 0 ? (
              <p className="location-empty">
                You haven&apos;t added any addresses.
              </p>
            ) : (
              addresses.map((address) => (
                <button
                  key={address.id}
                  className="saved-location-option"
                  onClick={() =>
                    selectLocation(
                      address.city,
                        address.postalCode,
                        address.id
                    )
                  }
                >
                  <MapPin size={18} aria-hidden="true" />
                  <CustomerAddressSummary address={address} />
                </button>
              ))
            )}

            {customer && (
              <button
                className="add-location-option"
                onClick={() => {
                  setOpen(false);
                  openModal("address");
                }}
              >
                + Add a new address
              </button>
            )}

            {!customer && (
              <button
                className="add-location-option"
                onClick={() => {
                  setOpen(false);
                  openModal("login");
                }}
              >
                Sign in to continue
              </button>
            )}
          </div>
        </>
      )}

      {status && (
        <div
          role="status"
          aria-live="polite"
          className={`delivery-status ${
            available === true
              ? "delivery-success"
              : available === false
                ? "delivery-unavailable"
                : "delivery-error"
          }`}
        >
          <span className="delivery-status-message">{status}</span>
          <button
            type="button"
            className="delivery-status-close"
            aria-label="Dismiss delivery message"
            onClick={() => setStatus("")}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}