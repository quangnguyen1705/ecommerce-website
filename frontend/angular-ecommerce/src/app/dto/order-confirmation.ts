import { PurchaseRequest } from './purchase-request';

/** UI snapshot of an accepted demo order, not a payment or shipment record. */
export interface OrderConfirmation {
  orderTrackingNumber: string;
  confirmedAt: Date;
  recipient: string;
  shippingAddress: PurchaseRequest['shippingAddress'];
  items: (PurchaseRequest['orderItems'][number] & { name: string })[];
  totalQuantity: number;
  totalPrice: number;
  /** Display currency and USD rate recorded with the order. Amounts above stay in USD. */
  currency?: string;
  exchangeRate?: number;
}
