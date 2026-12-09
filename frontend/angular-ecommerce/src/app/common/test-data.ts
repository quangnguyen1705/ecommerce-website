import { Product } from './product';

/** Build a product for unit tests; override only the fields a test cares about. */
export function makeProduct(overrides: Partial<Product> = {}): Product {
  const p = new Product(1, 'BOOK-TECH-1000', 'Crash Course in Python', 'Learn Python', 14.99,
    'assets/images/products/books/book-luv2code-1000.png', true, 100, new Date(), new Date());
  return Object.assign(p, overrides);
}
