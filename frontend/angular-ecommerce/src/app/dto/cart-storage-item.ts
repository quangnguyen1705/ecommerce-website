/** Minimal browser-persisted cart reference. Never store prices or personal data. */
export interface CartStorageItem {
  productId: number;
  quantity: number;
}
