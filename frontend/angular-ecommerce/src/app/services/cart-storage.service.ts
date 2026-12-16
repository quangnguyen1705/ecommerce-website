import { Injectable } from '@angular/core';
import { CartStorageItem } from '../dto/cart-storage-item';

@Injectable({ providedIn: 'root' })
export class CartStorageService {
  private readonly STORAGE_KEY = 'fn-store-cart-v1';

  /** Read references only. Storage access failures propagate to CartService. */
  load(): CartStorageItem[] {
    const raw = localStorage.getItem(this.STORAGE_KEY);
    if (raw === null) return [];
    let data: unknown;
    try {
      data = JSON.parse(raw);
    } catch {
      throw new Error('Invalid shopping cart JSON.');
    }
    if (!Array.isArray(data)) throw new Error('Invalid shopping cart format.');
    const unique = new Map<number, CartStorageItem>();
    for (const value of data) {
      if (!this.isValidItem(value)) continue;
      // Keep one reference per product; never sum untrusted duplicate records.
      if (!unique.has(value.productId)) {
        unique.set(value.productId, { productId: value.productId, quantity: value.quantity });
      }
    }
    return Array.from(unique.values());
  }

  /** Serialize an explicit allowlist, not the runtime CartItem object. */
  save(items: CartStorageItem[]): void {
    if (!items.length) { this.clear(); return; }
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(items.map(item => ({
      productId: item.productId, quantity: item.quantity
    }))));
  }

  /** Remove only our own key, never the sign-in SDK or other browser storage. */
  clear(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }

  private isValidItem(value: unknown): value is CartStorageItem {
    if (typeof value !== 'object' || value === null) return false;
    const item = value as Partial<CartStorageItem>;
    return typeof item.productId === 'number' && Number.isSafeInteger(item.productId) && item.productId > 0 &&
      typeof item.quantity === 'number' && Number.isSafeInteger(item.quantity) && item.quantity > 0;
  }
}
