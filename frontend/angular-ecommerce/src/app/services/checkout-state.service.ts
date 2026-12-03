import { Injectable } from '@angular/core';
import { CheckoutDraft } from '../dto/checkout-draft';

@Injectable({ providedIn: 'root' })
export class CheckoutStateService {
  private draft: CheckoutDraft | null = null;

  /** Explicitly copy allowed fields; never retain card number, CVV or tokens. */
  saveDraft(draft: CheckoutDraft): void {
    const address = (a: CheckoutDraft['shippingAddress']) => ({
      country: a.country, street: a.street, city: a.city,
      state: a.state, zipCode: a.zipCode
    });
    this.draft = {
      customer: { firstName: draft.customer.firstName,
        lastName: draft.customer.lastName, email: draft.customer.email },
      shippingAddress: address(draft.shippingAddress),
      billingAddress: address(draft.billingAddress),
      sameAddress: draft.sameAddress,
      demoPaymentSummary: draft.demoPaymentSummary,
      cartFingerprint: draft.cartFingerprint
    };
  }

  /** Consume the draft once. Discard it if the cart has changed. */
  takeDraft(cartFingerprint: string): CheckoutDraft | null {
    const draft = this.draft;
    this.clearDraft();
    return draft?.cartFingerprint === cartFingerprint ? draft : null;
  }

  clearDraft(): void { this.draft = null; }
}
