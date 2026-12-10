import { OrderHistoryItem } from './order-history-item';
/** Order read model matching the Spring Boot JSON contract. */
export interface OrderHistory {
  orderTrackingNumber: string;
  totalQuantity: number;
  totalPrice: number;
  /** Currency the order was placed in and its USD rate then (null on orders before v2.0: USD). */
  currency?: string | null;
  exchangeRate?: number | null;
  status: string;
  dateCreated: string;
  items: OrderHistoryItem[];
}
