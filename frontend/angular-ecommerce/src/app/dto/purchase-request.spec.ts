import { PurchaseRequest } from './purchase-request';

describe('PurchaseRequest', () => {
  it('matches the purchase endpoint contract', () => {
    const address = { street: '1 Main St', city: 'Seattle', state: 'Washington', country: 'United States', zipCode: '98101' };
    const request: PurchaseRequest = {
      customer: { firstName: 'Ann', lastName: 'Lee', email: 'ann@example.com' },
      shippingAddress: address, billingAddress: address,
      order: { totalQuantity: 1, totalPrice: 14.99 },
      orderItems: [{ productId: 3, imageUrl: 'x.png', quantity: 1, unitPrice: 14.99 }]
    };
    expect(Object.keys(request)).toEqual(['customer', 'shippingAddress', 'billingAddress', 'order', 'orderItems']);
  });
});
