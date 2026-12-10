/** Wire-format contract for the purchase endpoint. Keep aligned with Java DTO. */
export interface PurchaseAddress {
  street: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
}
export interface PurchaseRequest {
  customer: { firstName: string; lastName: string; email: string };
  shippingAddress: PurchaseAddress;
  billingAddress: PurchaseAddress;
  /** Totals are in USD. `currency` is the one the shopper saw; the server stores it with its rate. */
  order: { totalQuantity: number; totalPrice: number; currency?: string };
  orderItems: { productId: number; imageUrl: string; quantity: number; unitPrice: number }[];
}
