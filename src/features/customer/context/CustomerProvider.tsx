"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type {
  Customer,
  CustomerAddress,
} from "../types/customer.types";

import {
  getCustomerProfile,
  getCustomerAddresses,
} from "../services/customer.service";

import { logoutCustomer } from "../auth/auth.service";

type ModalType =
  | "login"
  | "otp"
  | "profile"
  | "address"
  | null;

interface CustomerContextType {
  customer: Customer | null;
  addresses: CustomerAddress[];
  selectedAddress: CustomerAddress | null;
  selectedAddressId: number | null;
  loading: boolean;
  modal: ModalType;
  mobileNumber: string;
  setMobileNumber: (mobile: string) => void;
  developmentOtp: string | null;
  addressToEdit: CustomerAddress | null;

  openModal: (modal: ModalType) => void;
  openAddress: (address?: CustomerAddress) => void;
  openOtp: (mobile: string, developmentOtp?: string | null) => void;
  closeModal: () => void;
  refreshCustomer: () => Promise<Customer | null>;
  refreshAddresses: () => Promise<void>;
  selectAddress: (addressId: number | null) => void;
  loginSuccess: (customer: Customer) => Promise<void>;
  logout: () => Promise<void>;
}

const CustomerContext =
  createContext<CustomerContextType | undefined>(undefined);

export function CustomerProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] =
    useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<ModalType>(null);
  const [mobileNumber, setMobileNumber] = useState("");
  const [developmentOtp, setDevelopmentOtp] = useState<string | null>(null);
  const [addressToEdit, setAddressToEdit] =
    useState<CustomerAddress | null>(null);

  const refreshCustomer = useCallback(async () => {
    try {
      const data = await getCustomerProfile();
      setCustomer(data);
      return data;
    } catch {
      setCustomer(null);
      setAddresses([]);
      setSelectedAddressId(null);
      return null;
    }
  }, []);

  const refreshAddresses = useCallback(async () => {
    try {
      const data = await getCustomerAddresses();
      setAddresses(data);
      setSelectedAddressId((currentId) =>
        data.some((address) => address.id === currentId)
          ? currentId
          : (data.find((address) => address.defaultAddress) ??
              data[0])?.id ?? null
      );
    } catch {
      setAddresses([]);
      setSelectedAddressId(null);
    }
  }, []);

  useEffect(() => {
    async function initialize() {
      try {
        const data = await refreshCustomer();
        if (data) {
          await refreshAddresses();
        }
      } finally {
        setLoading(false);
      }
    }

    void initialize();
  }, [refreshAddresses, refreshCustomer]);

  const selectedAddress =
    addresses.find((address) => address.id === selectedAddressId) ?? null;

  const selectAddress = useCallback((addressId: number | null) => {
    setSelectedAddressId(addressId);
  }, []);

  const openModal = (value: ModalType) => {
    setDevelopmentOtp(null);

    if (value === "login") {
      setMobileNumber("");
    }

    if (value === "address") {
      setAddressToEdit(null);
    }

    setModal(value);
  };

  const openAddress = (address?: CustomerAddress) => {
    setAddressToEdit(address ?? null);
    setModal("address");
  };

  const openOtp = (
    mobile: string,
    otp?: string | null
  ) => {
    setMobileNumber(mobile);
    setDevelopmentOtp(otp ?? null);
    setModal("otp");
  };

  const closeModal = () => {
    setAddressToEdit(null);
    setDevelopmentOtp(null);
    setModal(null);
  };

  const loginSuccess = async (data: Customer) => {
    setCustomer(data);
    setDevelopmentOtp(null);
    setModal(null);
    await refreshAddresses();
  };

  const logout = async () => {
    await logoutCustomer();
    setCustomer(null);
    setAddresses([]);
    setSelectedAddressId(null);
    setModal(null);
  };

  return (
    <CustomerContext.Provider
      value={{
        customer,
        addresses,
        selectedAddress,
        selectedAddressId: selectedAddress?.id ?? null,
        loading,
        modal,
        mobileNumber,
        setMobileNumber,
        developmentOtp,
        addressToEdit,
        openModal,
        openAddress,
        openOtp,
        closeModal,
        refreshCustomer,
        refreshAddresses,
        selectAddress,
        loginSuccess,
        logout,
      }}
    >
      {children}
    </CustomerContext.Provider>
  );
}

export function useCustomer() {
  const context = useContext(CustomerContext);

  if (!context) {
    throw new Error(
      "useCustomer must be used inside CustomerProvider."
    );
  }

  return context;
}