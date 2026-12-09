import { Address } from './address';
import { Customer } from './customer';
import { Order } from './order';
import { Purchase } from './purchase';

describe('Purchase', () => {
  it('groups customer, addresses, order and items', () => {
    const shipping = new Address('100 Main Street', 'Seattle', 'Washington', 'United States', '98101');
    const purchase = new Purchase(new Customer('Ann', 'Lee', 'ann@example.com'), shipping, shipping, new Order(1, 9.99));
    expect(purchase.customer.email).toBe('ann@example.com');
    expect(purchase.shippingAddress.country).toBe('United States');
    expect(purchase.shippingAddress.zipCode).toBe('98101');
    expect(purchase.orderItems).toEqual([]);
  });
});
