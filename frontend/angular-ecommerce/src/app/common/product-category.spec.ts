import { ProductCategory } from './product-category';

describe('ProductCategory', () => {
  it('keeps id and name', () => {
    const category = new ProductCategory(1, 'Books');
    expect(category.id).toBe(1);
    expect(category.categoryName).toBe('Books');
  });
});
