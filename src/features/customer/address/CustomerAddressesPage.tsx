"use client";

import Link from "next/link";
import { useState } from "react";
import { useCustomer } from "../context/CustomerProvider";
import {
  deleteCustomerAddress,
  setDefaultCustomerAddress,
} from "../services/customer.service";

export default function CustomerAddressesPage() {
  const {
    customer,
    addresses,
    loading,
    openModal,
    openAddress,
    refreshAddresses,
  } = useCustomer();
  const [busyAddressId, setBusyAddressId] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function removeAddress(id: number) {
    if (!window.confirm("Delete this saved address?")) return;

    setBusyAddressId(id);
    setError("");
    try {
      await deleteCustomerAddress(id);
      await refreshAddresses();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to delete address.");
    } finally {
      setBusyAddressId(null);
    }
  }

  async function makeDefault(id: number) {
    setBusyAddressId(id);
    setError("");
    try {
      await setDefaultCustomerAddress(id);
      await refreshAddresses();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to update address.");
    } finally {
      setBusyAddressId(null);
    }
  }

  return (
    <div className="min-h-[65vh] bg-gray-50">
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* <Link
          href="/account/orders"
          className="text-sm font-semibold text-emerald-700 hover:underline"
        >
          ← Back to my orders
        </Link> */}

        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            {/* <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
              Your account
            </p> */}
            <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
              My addresses
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Manage the delivery addresses saved to your account.
            </p>
          </div>
          {customer && !loading && (
            <button
              type="button"
              onClick={() => openAddress()}
              className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              + Add address
            </button>
          )}
        </div>

        {error && (
          <p
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        {loading ? (
          <div className="mt-6 animate-pulse rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
            Loading your saved addresses...
          </div>
        ) : !customer ? (
          <section className="mt-6 rounded-2xl border border-gray-200 bg-white px-5 py-12 text-center shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">
              Sign in to view your addresses
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Your saved delivery addresses are available after you sign in.
            </p>
            <button
              type="button"
              onClick={() => openModal("login")}
              className="mt-5 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              Sign in
            </button>
          </section>
        ) : addresses.length === 0 ? (
          <section className="mt-6 rounded-2xl border border-gray-200 bg-white px-5 py-12 text-center shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">
              No saved addresses
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Add a delivery address to make checkout quicker.
            </p>
            <button
              type="button"
              onClick={() => openAddress()}
              className="mt-5 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              Add your first address
            </button>
          </section>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {addresses.map((address) => (
              <article
                key={address.id}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-bold text-gray-900">
                    {address.label || "Delivery address"}
                  </h2>
                  {address.defaultAddress && (
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      Default
                    </span>
                  )}
                </div>

                <p className="mt-4 text-sm font-semibold text-gray-900">
                  {address.receiverName}
                </p>
                <p className="mt-1 text-sm text-gray-600">
                  {address.receiverMobile}
                </p>
                <p className="mt-3 text-sm leading-6 text-gray-600">
                  {address.fullAddress}
                  <br />
                  {address.city} – {address.postalCode}
                </p>

                <div className="mt-5 flex flex-wrap gap-3 border-t border-gray-100 pt-4">
                  <button
                    type="button"
                    disabled={busyAddressId !== null}
                    onClick={() => openAddress(address)}
                    className="text-sm font-semibold text-emerald-700 hover:underline disabled:opacity-50"
                  >
                    Edit
                  </button>
                  {!address.defaultAddress && (
                    <button
                      type="button"
                      disabled={busyAddressId !== null}
                      onClick={() => void makeDefault(address.id)}
                      className="text-sm font-semibold text-gray-700 hover:underline disabled:opacity-50"
                    >
                      {busyAddressId === address.id
                        ? "Updating..."
                        : "Set as default"}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyAddressId !== null}
                    onClick={() => void removeAddress(address.id)}
                    className="text-sm font-semibold text-red-600 hover:underline disabled:opacity-50"
                  >
                    {busyAddressId === address.id ? "Updating..." : "Delete"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
