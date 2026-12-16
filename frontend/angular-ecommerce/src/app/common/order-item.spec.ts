import { CartItem } from './cart-item';
import { OrderItem } from './order-item';
import { makeProduct } from './test-data';

describe('OrderItem', () => {
  it('maps a cart item to an order line', () => {
    const cartItem = new CartItem(makeProduct({ id: 26 }));
    cartItem.quantity = 2;
    const line = new OrderItem(cartItem);
    expect(line.productId).toBe(26);
    expect(line.quantity).toBe(2);
  });
});
