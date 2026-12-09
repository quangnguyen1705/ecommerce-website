import { OrderConfirmation } from './order-confirmation';

describe('OrderConfirmation', () => {
  it('describes an accepted order snapshot', () => {
    const order: OrderConfirmation = {
      orderTrackingNumber: 'abc', confirmedAt: new Date(), recipient: 'Ann Lee',
      shippingAddress: { street: '1 Main St', city: 'Seattle', state: 'Washington', country: 'United States', zipCode: '98101' },
      items: [{ productId: 1, imageUrl: 'x.png', quantity: 2, unitPrice: 5, name: 'Mug' }],
      totalQuantity: 2, totalPrice: 10
    };
    expect(order.items[0].quantity * order.items[0].unitPrice).toBe(order.totalPrice);
  });
});
