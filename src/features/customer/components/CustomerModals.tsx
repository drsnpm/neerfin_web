"use client";

import LoginModal from "../auth/LoginModal";
import OtpModal from "../auth/OtpModal";
import ProfileModal from "../profile/ProfileModal";
import AddressModal from "../address/AddressModal";
import { useCustomer } from "../context/CustomerProvider";

export default function CustomerModals() {
  const { modal } = useCustomer();

  return (
    <>
      <LoginModal />
      {modal === "otp" && <OtpModal />}
      <ProfileModal />
      <AddressModal />
    </>
  );
}