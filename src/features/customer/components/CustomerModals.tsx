"use client";

import LoginModal from "../auth/LoginModal";
import OtpModal from "../auth/OtpModal";
import ProfileModal from "../profile/ProfileModal";
import AddressModal from "../address/AddressModal";

export default function CustomerModals() {
  return (
    <>
      <LoginModal />
      <OtpModal />
      <ProfileModal />
      <AddressModal />
    </>
  );
}