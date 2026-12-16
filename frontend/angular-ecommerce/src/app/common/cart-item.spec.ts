import { CartItem } from './cart-item';
import { makeProduct } from './test-data';

describe('CartItem', () => {
  it('copies the product fields and starts at quantity 1', () => {
    const item = new CartItem(makeProduct({ id: 3, unitPrice: 14.99 }));
    expect(item.id).toBe(3);
    expect(item.unitPrice).toBe(14.99);
    expect(item.quantity).toBe(1);
  });
});
