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
  order: { totalQuantity: number; totalPrice: number };
  orderItems: { productId: number; imageUrl: string; quantity: number; unitPrice: number }[];
}
