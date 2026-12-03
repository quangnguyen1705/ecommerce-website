/** UI-only checkout snapshot. Country values are form codes, not API names. */
export interface CheckoutContactDraft {
  firstName: string;
  lastName: string;
  email: string;
}

export interface CheckoutAddressDraft {
  country: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
}

/** Only completed demo checkouts are preserved in this release. */
export interface CheckoutDraft {
  customer: CheckoutContactDraft;
  shippingAddress: CheckoutAddressDraft;
  billingAddress: CheckoutAddressDraft;
  sameAddress: boolean;
  demoPaymentSummary: string;
  cartFingerprint: string;
}
