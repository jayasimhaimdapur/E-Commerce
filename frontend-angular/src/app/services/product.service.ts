import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product, ProductRequest, PageResponse, ProductFilterParams } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8080/api/products';

  /**
   * Fetch paginated products with optional category and search keyword filter.
   */
  getProducts(params?: ProductFilterParams): Observable<PageResponse<Product>> {
    let httpParams = new HttpParams();

    if (params) {
      if (params.category && params.category !== 'all') {
        httpParams = httpParams.set('category', params.category);
      }
      if (params.keyword && params.keyword.trim().length > 0) {
        httpParams = httpParams.set('keyword', params.keyword.trim());
      }
      if (params.page !== undefined) {
        httpParams = httpParams.set('page', params.page.toString());
      }
      if (params.size !== undefined) {
        httpParams = httpParams.set('size', params.size.toString());
      }
      if (params.sortBy) {
        httpParams = httpParams.set('sortBy', params.sortBy);
      }
      if (params.sortDir) {
        httpParams = httpParams.set('sortDir', params.sortDir);
      }
    }

    return this.http.get<PageResponse<Product>>(this.apiUrl, { params: httpParams });
  }

  /**
   * Get single product by id.
   */
  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }

  /**
   * Create product (Admin POST).
   */
  createProduct(product: ProductRequest): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, product);
  }

  /**
   * Update product (Admin PUT).
   */
  updateProduct(id: number, product: ProductRequest): Observable<Product> {
    return this.http.put<Product>(`${this.apiUrl}/${id}`, product);
  }

  /**
   * Delete product (Admin DELETE).
   */
  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  /**
   * Fetch distinct categories from the backend.
   */
  getCategories(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/categories`);
  }
}
