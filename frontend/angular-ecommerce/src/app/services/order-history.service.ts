import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api-config';
import { OrderHistoryResponse } from '../dto/order-history-response';

/** Retrieve only the signed-in customer's orders; identity comes from JWT. */
@Injectable({ providedIn: 'root' })
export class OrderHistoryService {
  constructor(private http: HttpClient) {}
  getOrders(page = 0, size = 10): Observable<OrderHistoryResponse> {
    const params = new HttpParams().set('page', String(page)).set('size', String(size));
    return this.http.get<OrderHistoryResponse>(`${API_BASE_URL}/orders/me`, { params });
  }
}
