/** Successful purchase response returned by Spring Boot. */
export interface PurchaseResponse {
  orderTrackingNumber: string;
  /** Currency recorded on the order and its USD rate at the time it was placed. */
  currency?: string;
  exchangeRate?: number;
}
