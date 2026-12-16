import { PurchaseResponse } from './purchase-response';

describe('PurchaseResponse', () => {
  it('carries the order tracking number', () => {
    const response: PurchaseResponse = { orderTrackingNumber: 'abc-123' };
    expect(response.orderTrackingNumber).toBe('abc-123');
  });
});
