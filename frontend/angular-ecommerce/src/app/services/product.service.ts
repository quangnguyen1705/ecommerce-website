import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { Product } from '../common/product';
import { ProductCategory } from '../common/product-category';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private baseUrl = "http://localhost:8080/api/products";

  private categoryUrl = 'http://localhost:8080/api/product-category';


  constructor(private httpClient: HttpClient) { }

  getProduct(theProductId: number): Observable<Product> {

    // need to build URL based on product id
    const productUrl = `${this.baseUrl}/${theProductId}`;
    return this.httpClient.get<Product>(productUrl);
  }
  /** Retrieve the entire catalog when no category is selected. */
  getAllProductsPaginate(page: number, size: number): Observable<GetResponseProducts> {
    return this.httpClient.get<GetResponseProducts>(`${this.baseUrl}?page=${page}&size=${size}`);
  }

  getProductListPaginate(thePage: number,
                         thePageSize: number,
                         theCategoryId: number): Observable<GetResponseProducts> {

    // need to build URL based on category id, page and size
    const searchUrl = `${this.baseUrl}/search/findByCategoryId?id=${theCategoryId}`
                    + `&page=${thePage}&size=${thePageSize}`;

    return this.httpClient.get<GetResponseProducts>(searchUrl);
  }

  getProductList(theCategoryId: number): Observable<Product[]> {

    // need to build URL based on category id
    const searchUrl = `${this.baseUrl}/search/findByCategoryId?id=${theCategoryId}`;


    return this.httpClient.get<GetResponseProducts>(searchUrl).pipe(map(response => response._embedded.products));
  }

  searchProducts(theKeyword: string): Observable<Product[]> {

    // need to build URL based on the keyword
    const searchUrl = `${this.baseUrl}/search/findByNameContaining?name=${encodeURIComponent(theKeyword)}`;

    return this.getProducts(searchUrl);
  }

   searchProductsPaginate(thePage: number,
                        thePageSize: number,
                        theKeyword: string): Observable<GetResponseProducts> {

    // need to build URL based on keyword, page and size
    const searchUrl = `${this.baseUrl}/search/findByNameContaining?name=${encodeURIComponent(theKeyword)}`
                    + `&page=${thePage}&size=${thePageSize}`;

    return this.httpClient.get<GetResponseProducts>(searchUrl);
  }

  private getProducts(searchUrl: string): Observable<Product[]> {
    return this.httpClient.get<GetResponseProducts>(searchUrl).pipe(map(response => response._embedded.products));
  }



  /**
   * One catalog query for the product list: optional category or keyword,
   * optional inclusive price range and an optional Spring Data sort (e.g. 'unitPrice,asc').
   */
  getCatalogPage(query: CatalogQuery): Observable<GetResponseProducts> {
    const hasPrice = query.minPrice != null || query.maxPrice != null;
    let params = new HttpParams().set('page', String(query.page)).set('size', String(query.size));
    let path = '';
    if (query.keyword != null) {
      path = hasPrice ? '/search/findByNameContainingAndUnitPriceBetween' : '/search/findByNameContaining';
      params = params.set('name', query.keyword);
    } else if (query.categoryId != null) {
      path = hasPrice ? '/search/findByCategoryIdAndUnitPriceBetween' : '/search/findByCategoryId';
      params = params.set('id', String(query.categoryId));
    } else if (hasPrice) {
      path = '/search/findByUnitPriceBetween';
    }
    if (hasPrice) {
      params = params.set('minPrice', String(query.minPrice ?? 0))
                     .set('maxPrice', String(query.maxPrice ?? MAX_PRICE));
    }
    if (query.sort) {
      params = params.append('sort', query.sort);
      // Stable order between pages when prices or names are equal.
      params = params.append('sort', 'id,asc');
    }
    return this.httpClient.get<GetResponseProducts>(`${this.baseUrl}${path}`, { params });
  }

  /** Category of one product, through the Spring Data REST association link. */
  getProductCategory(theProductId: number): Observable<ProductCategory> {
    return this.httpClient.get<ProductCategory>(`${this.baseUrl}/${theProductId}/category`);
  }

  getProductCategories(): Observable<ProductCategory[]> {

    return this.httpClient.get<GetResponseProductCategory>(this.categoryUrl).pipe(
      map(response => response._embedded.productCategory)
    );
  }

}

/** Upper bound sent when only a minimum price is set (matches decimal(13,2)). */
const MAX_PRICE = 99999999999.99;

export interface CatalogQuery {
  page: number;          // zero-based
  size: number;
  categoryId?: number | null;
  keyword?: string | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  sort?: string | null;  // Spring Data sort, e.g. 'unitPrice,asc'
}

export interface GetResponseProducts {
  _embedded: {
    products: Product[];
  },
  page: {
    size: number,
    totalElements: number,
    totalPages: number,
    number: number
  }

}

interface GetResponseProductCategory {
  _embedded: {
    productCategory: ProductCategory[];
  }
}
