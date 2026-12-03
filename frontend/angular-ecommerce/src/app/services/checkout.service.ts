import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { PurchaseRequest } from '../dto/purchase-request';
import { PurchaseResponse } from '../dto/purchase-response';

@Injectable({ providedIn: 'root' })
export class CheckoutService {
  private readonly purchaseUrl = 'http://localhost:8080/api/checkout/purchase';
  constructor(private http: HttpClient) {}
  /** Send the purchase request; the caller subscribes and handles UI state. */
  placeOrder(purchase: PurchaseRequest): Observable<PurchaseResponse> {
    return this.http.post<PurchaseResponse>(this.purchaseUrl, purchase);
  }
}
