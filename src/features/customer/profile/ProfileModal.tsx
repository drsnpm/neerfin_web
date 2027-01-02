"use client";

import Link from "next/link";
import { useState } from "react";
import { useCustomer } from "../context/CustomerProvider";
import { updateCustomerProfile } from "../services/customer.service";
import "./profile.css";

export default function ProfileModal() {
  const {
    customer,
    modal,
    closeModal,
    refreshCustomer,
    logout,
  } = useCustomer();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(customer?.name ?? "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (modal !== "profile" || !customer) return null;

  async function saveName() {
    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await updateCustomerProfile(name.trim());
      await refreshCustomer();
      setEditing(false);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Update failed."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Logout failed."
      );
    }
  }

  return (
    <div className="customer-overlay" onMouseDown={closeModal}>
      <section
        className="customer-modal profile-modal"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="profile-heading">
          <h2>My account</h2>
          <button className="modal-close" onClick={closeModal}>
            ×
          </button>
        </div>

        <div className="profile-information">
          <div className="profile-avatar">
            {customer.name?.charAt(0).toUpperCase() || "C"}
          </div>

          <div className="profile-details">
            {editing ? (
              <input
                className="profile-input"
                value={name}
                maxLength={100}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                aria-label="Your name"
              />
            ) : (
              <strong>{customer.name}</strong>
            )}
            <span>+91 {customer.mobileNumber.replace(/^\+91/, "")}</span>
            {editing && (
              <div className="profile-edit-actions">
                <button
                  type="button"
                  className="profile-link"
                  onClick={() => {
                    setName(customer.name);
                    setEditing(false);
                    setError("");
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="profile-save-button"
                  disabled={loading}
                  onClick={saveName}
                >
                  {loading ? "Saving..." : "Save"}
                </button>
              </div>
            )}
          </div>
          {!editing && (
            <button
              type="button"
              className="profile-link profile-edit-button"
              onClick={() => {
                setName(customer.name);
                setEditing(true);
                setError("");
              }}
            >
              Edit
            </button>
          )}
        </div>

        {error && <div className="form-error">{error}</div>}

        <div className="profile-section profile-navigation">
          <Link
            href="/account/orders"
            className="account-navigation-link"
            onClick={closeModal}
          >
            <span className="account-navigation-copy">
              <strong>My orders</strong>
              <small>View order history and delivery updates</small>
            </span>
            <span className="account-navigation-arrow" aria-hidden="true">→</span>
          </Link>
          <Link
            href="/account/wishlist"
            className="account-navigation-link"
            onClick={closeModal}
          >
            <span className="account-navigation-copy">
              <strong>My wishlist</strong>
              <small>View your saved seafood items</small>
            </span>
            <span className="account-navigation-arrow" aria-hidden="true">→</span>
          </Link>
          <Link
            href="/account/addresses"
            className="account-navigation-link"
            onClick={closeModal}
          >
            <span className="account-navigation-copy">
              <strong>Saved addresses</strong>
              <small>Manage your delivery addresses</small>
            </span>
            <span className="account-navigation-arrow" aria-hidden="true">→</span>
          </Link>
        </div>

        <button className="logout-button" onClick={handleLogout}>
          Log out
        </button>
      </section>
    </div>
  );
}