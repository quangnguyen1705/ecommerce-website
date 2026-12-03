/** Purchased item; unitPrice is the historical purchase price. */
export interface OrderHistoryItem {
  productId: number;
  productName: string;
  imageUrl: string;
  quantity: number;
  unitPrice: number;
}
