import { OrderHistoryItem } from './order-history-item';
/** Order read model matching the Spring Boot JSON contract. */
export interface OrderHistory {
  orderTrackingNumber: string;
  totalQuantity: number;
  totalPrice: number;
  status: string;
  dateCreated: string;
  items: OrderHistoryItem[];
}
