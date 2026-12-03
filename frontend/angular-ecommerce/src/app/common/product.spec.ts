import { Product } from './product';

describe('Product', () => {

  it('should create an instance', () => {

    const product = new Product(
      'SKU-001',
      'Laptop',
      'Test Product',
      999.99,
      'assets/images/products/laptop.png',
      true,
      10,
      new Date(),
      new Date()
    );

    expect(product).toBeTruthy();

  });

});
