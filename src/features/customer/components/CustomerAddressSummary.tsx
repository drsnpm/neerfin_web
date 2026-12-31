import type { CustomerAddress } from "../types/customer.types";

interface Props {
  address: CustomerAddress;
}

export default function CustomerAddressSummary({ address }: Props) {
  return (
    <span className="customer-address-summary">
      <span className="customer-address-summary-main">
        <strong>{address.receiverName}</strong>
        <span> · {address.fullAddress}</span>
        {address.defaultAddress && <span> · Default</span>}
      </span>
      <small className="customer-address-summary-meta">
        {address.city} · {address.postalCode}
      </small>
    </span>
  );
}
