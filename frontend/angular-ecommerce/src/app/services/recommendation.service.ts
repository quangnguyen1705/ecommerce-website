import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api-config';
import { RecommendationResponse } from '../dto/recommendation-response';

/** Read-only client for public recommendation endpoints. */
@Injectable({ providedIn: 'root' })
export class RecommendationService {
  constructor(private http: HttpClient) {}

  /** Retrieve related products for the currently viewed product. */
  getRelatedProducts(productId: number, limit = 6): Observable<RecommendationResponse> {
    const params = new HttpParams().set('limit', String(limit));
    return this.http.get<RecommendationResponse>(
      `${API_BASE_URL}/products/${productId}/recommendations`, { params }
    );
  }

  /** Retrieve global best sellers without authentication. */
  getPopularProducts(limit = 6): Observable<RecommendationResponse> {
    const params = new HttpParams().set('limit', String(limit));
    return this.http.get<RecommendationResponse>(
      `${API_BASE_URL}/recommendations/popular`, { params }
    );
  }
}
