import { makeProduct } from './test-data';

describe('Product', () => {
  it('keeps the values it was built with', () => {
    const product = makeProduct({ id: 7, unitPrice: 20.5 });
    expect(product.id).toBe(7);
    expect(product.unitPrice).toBe(20.5);
  });
});
