"use client";

import { useState } from "react";
import { useCustomer } from "../context/CustomerProvider";
import {
  addCustomerAddress,
  updateCustomerAddress,
} from "../services/customer.service";
import type { AddressRequest } from "../types/customer.types";
import AddressForm from "./AddressForm";
import "./address.css";

export default function AddressModal() {
  const {
    modal,
    closeModal,
    refreshAddresses,
    addressToEdit,
  } = useCustomer();

  const [loading, setLoading] = useState(false);

  if (modal !== "address") return null;

  async function saveAddress(data: AddressRequest) {
    setLoading(true);

    try {
      if (addressToEdit) {
        await updateCustomerAddress(addressToEdit.id, data);
      } else {
        await addCustomerAddress(data);
      }

      await refreshAddresses();
      closeModal();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="customer-overlay" onMouseDown={closeModal}>
      <section
        className="customer-modal address-modal"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="address-heading">
          <h2>
            {addressToEdit ? "Edit delivery address" : "Add delivery address"}
          </h2>
          <button className="modal-close" onClick={closeModal}>
            ×
          </button>
        </div>

        <AddressForm
          onSubmit={saveAddress}
          loading={loading}
          initialValues={
            addressToEdit
              ? {
                  fullAddress: addressToEdit.fullAddress,
                  city: addressToEdit.city,
                  postalCode: addressToEdit.postalCode,
                  receiverName: addressToEdit.receiverName,
                  receiverMobile: addressToEdit.receiverMobile.replace(
                    /^\+91/,
                    ""
                  ),
                  latitude: addressToEdit.latitude,
                  longitude: addressToEdit.longitude,
                }
              : undefined
          }
          submitLabel={addressToEdit ? "Save changes" : "Save address"}
        />
      </section>
    </div>
  );
}