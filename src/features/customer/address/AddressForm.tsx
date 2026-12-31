"use client";

import { useState } from "react";

import type { AddressRequest } from "../types/customer.types";
import { getCurrentLocation } from "../location/location.service";

function fieldClass(value: string) {
  return value ? "address-field has-value" : "address-field";
}

interface Props {
  onSubmit: (data: AddressRequest) => Promise<void>;
  loading: boolean;
  initialValues?: AddressRequest;
  submitLabel?: string;
}

export default function AddressForm({
  onSubmit,
  loading,
  initialValues,
  submitLabel = "Save address",
}: Props) {
  const [form, setForm] = useState<AddressRequest>({
    fullAddress: initialValues?.fullAddress ?? "",
    city: initialValues?.city ?? "",
    postalCode: initialValues?.postalCode ?? "",
    receiverName: initialValues?.receiverName ?? "",
    receiverMobile: initialValues?.receiverMobile ?? "",
    latitude: initialValues?.latitude ?? null,
    longitude: initialValues?.longitude ?? null,
  });

  const [error, setError] = useState("");
  const [locating, setLocating] = useState(false);

  function update(
    field: keyof AddressRequest,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function useCurrentLocation() {
    try {
      setLocating(true);
      setError("");

      const location = await getCurrentLocation();

      setForm((previous) => ({
        ...previous,
        fullAddress: location.fullAddress,
        city: location.city,
        postalCode: location.postalCode,
        latitude: location.latitude,
        longitude: location.longitude,
      }));
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to get location."
      );
    } finally {
      setLocating(false);
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!/^[1-9][0-9]{5}$/.test(form.postalCode)) {
      setError("Enter a valid 6-digit PIN code.");
      return;
    }

    if (!/^[6-9][0-9]{9}$/.test(form.receiverMobile)) {
      setError("Enter a valid 10-digit receiver mobile number.");
      return;
    }

    try {
      await onSubmit({
        ...form,
        fullAddress: form.fullAddress.trim(),
        city: form.city.trim(),
        postalCode: form.postalCode.trim(),
        receiverName: form.receiverName.trim(),
        receiverMobile: `+91${form.receiverMobile}`,
      });
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to save address."
      );
    }
  }

  return (
    <form className="address-form" onSubmit={submit}>
      <button
        type="button"
        className="current-location-button"
        onClick={useCurrentLocation}
        disabled={locating}
      >
        {locating ? "Finding location..." : "◎ Use current location"}
      </button>

      <div className={fieldClass(form.fullAddress)}>
        <label htmlFor="customer-address-full">Full address</label>
        <textarea
          id="customer-address-full"
          required
          maxLength={500}
          rows={3}
          value={form.fullAddress}
          onChange={(e) => update("fullAddress", e.target.value)}
          // placeholder="House number, street, landmark..."
        />
      </div>

      <div className="address-form-row">
        <div className={fieldClass(form.city)}>
          <label htmlFor="customer-address-city">City</label>
          <input
            id="customer-address-city"
            required
            maxLength={100}
            value={form.city}
            onChange={(e) => update("city", e.target.value)}
            // placeholder="Enter city"
          />
        </div>

        <div className={fieldClass(form.postalCode)}>
          <label htmlFor="customer-address-postal-code">PIN code</label>
          <input
            id="customer-address-postal-code"
            required
            inputMode="numeric"
            maxLength={6}
            value={form.postalCode}
            onChange={(e) =>
              update(
                "postalCode",
                e.target.value.replace(/\D/g, "").slice(0, 6)
              )
            }
            // placeholder="6-digit PIN"
          />
        </div>
      </div>

      <div className={fieldClass(form.receiverName)}>
        <label htmlFor="customer-address-receiver-name">Receiver name</label>
        <input
          id="customer-address-receiver-name"
          required
          maxLength={100}
          value={form.receiverName}
          onChange={(e) => update("receiverName", e.target.value)}
          // placeholder="Who will receive the order?"
        />
      </div>

      <div className={`${fieldClass(form.receiverMobile)} address-mobile-field`}>
        <label htmlFor="customer-address-mobile">Receiver mobile number</label>
        <div className="address-mobile">
          <span>+91</span>
          <input
            id="customer-address-mobile"
            required
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={form.receiverMobile}
            onChange={(e) =>
              update(
                "receiverMobile",
                e.target.value.replace(/\D/g, "").slice(0, 10)
              )
            }
            // placeholder="10-digit mobile number"
          />
        </div>
      </div>

      {error && <div className="form-error">{error}</div>}

      <button
        className="primary-button"
        type="submit"
        disabled={loading || locating}
      >
        {loading ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}