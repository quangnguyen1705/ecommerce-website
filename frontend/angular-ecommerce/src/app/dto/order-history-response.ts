import { OrderHistory } from './order-history';
/** Zero-based server pagination metadata. */
export interface OrderHistoryResponse {
  content: OrderHistory[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}
