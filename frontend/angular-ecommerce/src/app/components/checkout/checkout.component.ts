import { Component, OnInit, OnDestroy, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Subscription } from 'rxjs';

import { Inject } from '@angular/core';
import { OKTA_AUTH } from '@okta/okta-angular';
import { OktaAuth } from '@okta/okta-auth-js';
import { finalize } from 'rxjs/operators';

import { CartService } from '../../services/cart.service';
import { CheckoutFormService } from '../../services/checkout-form.service';
import { Country } from '../../common/country';
import { State } from '../../common/state';
import { CheckoutValidators } from '../../validators/checkout.validators';
import { CheckoutService } from '../../services/checkout.service';
import { PurchaseRequest } from '../../dto/purchase-request';
import { PurchaseResponse } from '../../dto/purchase-response';
import { Router } from '@angular/router';
import { OrderConfirmationService } from '../../services/order-confirmation.service';
import { OrderConfirmation } from '../../dto/order-confirmation';
import { CheckoutStateService } from '../../services/checkout-state.service';
import { HttpErrorResponse } from '@angular/common/http';
import { CurrencyService } from '../../i18n/currency.service';

type AddressGroup = 'shippingAddress' | 'billingAddress';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.css']
})
export class CheckoutComponent implements OnInit, OnDestroy {
  // Reactive form: contact, shipping, billing and demo payment.
  checkoutFormGroup!: FormGroup;
  @ViewChild('orderSummary') orderSummary?: ElementRef<HTMLElement>;
  @ViewChild('placeOrderButton') placeOrderButton?: ElementRef<HTMLButtonElement>;
  // Step 0 means all four steps are complete.
  activeStep = 1;
  completedSteps = [false, false, false, false];
  editingStep: number | null = null;
  private returnStep = 1;
  private editSnapshot: { value: any; billing: any; sameAddress: boolean } | null = null;
  paymentSummary = '';
  get selectedTestCard(): string {
    return CheckoutValidators.selectedTestCard(this.checkoutFormGroup?.get('creditCard.cardType')?.value);
  }

  get selectedTestCvv(): string {
    return CheckoutValidators.selectedTestCvv(this.checkoutFormGroup?.get('creditCard.cardType')?.value);
  }

  get completedCount(): number {
    return this.completedSteps.filter(Boolean).length;
  }
  // Checkout UI state and API submission state.
  sameAddress = false;
  submitted = false;
  submitting = false;
  orderTrackingNumber = '';
  orderError = '';
  placedTotalPrice = 0;
  /** Cart lines shown in the order summary (same array as the cart). */
  get summaryItems() { return this.cartService.cartItems; }
  placedTotalQuantity = 0;
  paymentError = '';
  totalPrice = 0;
  totalQuantity = 0;
  readonly expirationMonths = Array.from({length: 12}, (_, i) => String(i + 1).padStart(2, '0'));
  readonly expirationYears = Array.from({length: 16}, (_, i) => String(new Date().getFullYear() + i));
  private readonly subscriptions = new Subscription();
  private readonly groupNames = ['customer', 'shippingAddress', 'billingAddress', 'creditCard'];

  // Country/state lookups are maintained separately for each address.
  countries: Country[] = [];
  countriesLoading = false;
  countriesError = '';
  states: Record<AddressGroup, State[]> = { shippingAddress: [], billingAddress: [] };
  statesLoading: Record<AddressGroup, boolean> = { shippingAddress: false, billingAddress: false };
  statesError: Record<AddressGroup, string> = { shippingAddress: '', billingAddress: '' };
  private stateRequests: Partial<Record<AddressGroup, Subscription>> = {};
  private countriesRequest?: Subscription;

  constructor(private formBuilder: FormBuilder,
              private cartService: CartService,
              private cdr: ChangeDetectorRef,
              private checkoutFormService: CheckoutFormService,
              private checkoutService: CheckoutService,
              private confirmationService: OrderConfirmationService,
              private router: Router,
              private checkoutState: CheckoutStateService,
              readonly currency: CurrencyService,
               // Shared Okta authentication instance.
              @Inject(OKTA_AUTH)
              private oktaAuth: OktaAuth) {}

  /** Initialize forms, cart totals and dependent country/state controls. */
  ngOnInit(): void {
    this.checkoutFormGroup = this.formBuilder.group({
      customer: this.formBuilder.group(CheckoutValidators.controls(CheckoutValidators.customerRules())),
      shippingAddress: this.createAddress(),
      billingAddress: this.createAddress(true),
      creditCard: this.formBuilder.group(CheckoutValidators.controls(CheckoutValidators.paymentRules()))
    });
    this.reviewCartDetail();
    this.cartService.computeCartTotals();
    this.subscriptions.add(this.group('creditCard').valueChanges.subscribe(() => this.paymentError = ''));
    for (const name of ['shippingAddress', 'billingAddress'] as AddressGroup[]) {
      this.subscriptions.add(this.group(name).get('country')!.valueChanges.subscribe(() => {
        this.group(name).get('state')!.setValue('', {emitEvent: false});
        this.loadStates(name);
      }));
    }
    this.subscriptions.add(this.group('shippingAddress').valueChanges.subscribe(() => {
      if (this.sameAddress) this.syncBilling();
    }));
    // A full refresh loses the RAM-only checkout draft, not the persisted cart.
    if (this.cartService.isCartReady) this.restoreCheckoutDraft();
    this.loadCountries();
  }


  /** Subscribe to live cart totals for the order summary. */
  reviewCartDetail(){
    // subcribe to cartService.totalQuantity
    this.subscriptions.add(this.cartService.totalPrice.subscribe(value => this.totalPrice = value));
     // subcribe to cartService.totalQuantity
    this.subscriptions.add(this.cartService.totalQuantity.subscribe(value => this.totalQuantity = value));
  }

  /** Load available countries from the backend. */
  loadCountries(): void {
    this.countriesRequest?.unsubscribe();
    this.countriesLoading = true;
    this.countriesError = '';
    this.countriesRequest = this.checkoutFormService.getCountries().subscribe({
      next: (countries: Country[]) => {
        this.countries = countries.slice().sort((a: Country, b: Country) => a.name.localeCompare(b.name));
        this.countriesLoading = false;
        if (!countries.length) this.countriesError = 'checkout.error.noCountries';
      },
      error: () => {
        this.countriesLoading = false;
        this.countriesError = 'checkout.error.countries';
      }
    });
    this.subscriptions.add(this.countriesRequest);
  }

  /** Convert a form country code into the address name expected by the API. */
  countryName(code: string): string {
    return this.countries.find(country => country.code === code)?.name ?? code;
  }

  /** Apply country-specific postal-code validation. */
  private updatePostalValidator(name: AddressGroup): void {
    const address = this.group(name);
    const zip = address.get('zipCode')!;
    zip.setValidators(CheckoutValidators.postalRules(address.get('country')!.value));
    zip.updateValueAndValidity({emitEvent: false});
  }

  /** Cancel stale requests and load states for the selected country. */
  loadStates(name: AddressGroup): void {
    this.stateRequests[name]?.unsubscribe();
    this.states[name] = [];
    this.statesLoading[name] = false;
    this.statesError[name] = '';
    this.updatePostalValidator(name);
    const code = this.group(name).get('country')!.value as string;
    if (!code) return;
    this.statesLoading[name] = true;
    const request = this.checkoutFormService.getStates(code).subscribe({
      next: (states: State[]) => {
        this.states[name] = states.slice().sort((a: State, b: State) => a.name.localeCompare(b.name));
        this.statesLoading[name] = false;
        if (!states.length) this.statesError[name] = 'checkout.error.noStates';
        const control = this.group(name).get('state')!;
        if (control.value && !states.some((state: State) => state.name === control.value)) {
          control.setValue('', {emitEvent: false});
        }
        if (name === 'shippingAddress' && this.sameAddress) this.syncBilling();
        if (this.canPlaceOrder) this.focusPlaceOrder();
      },
      error: () => {
        this.statesLoading[name] = false;
        this.statesError[name] = 'checkout.error.states';
        if (name === 'shippingAddress' && this.sameAddress) this.syncBilling();
      }
    });
    this.stateRequests[name] = request;
    this.subscriptions.add(request);
    if (name === 'shippingAddress' && this.sameAddress) this.syncBilling();
  }

  /** Validate both form fields and country/state lookup membership. */
  addressReady(name: AddressGroup): boolean {
    return CheckoutValidators.addressReady(
      this.group(name), this.countries, this.states[name],
      this.countriesLoading || this.statesLoading[name],
      !!(this.countriesError || this.statesError[name]), name === 'billingAddress'
    );
  }

  /** Reuse the modular address validation rules. */
  private createAddress(billing = false): FormGroup {
    return this.formBuilder.group(CheckoutValidators.controls(billing ? CheckoutValidators.billingRules() : CheckoutValidators.addressRules()));
  }

  /** Expose field-specific messages to the HTML template. */
  fieldErrors(group: string, field: string): string[] {
    return CheckoutValidators.errors(group, this.group(group), field);
  }

  /** Access a named nested reactive form. */
  group(name: string): FormGroup {
    return this.checkoutFormGroup.controls[name] as FormGroup;
  }

  /** Handle the same-address checkbox. */
  copyShippingAddressToBillingAddress(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    this.sameAddress = event.target.checked;
    if (this.sameAddress) this.syncBilling();
    else {
      this.group('billingAddress').reset({country: '', street: '', city: '', state: '', zipCode: ''}, {emitEvent: false});
      this.loadStates('billingAddress');
    }
  }

  /** Copy shipping values and lookup state without triggering recursive events. */
  private syncBilling(): void {
    this.stateRequests.billingAddress?.unsubscribe();
    this.group('billingAddress').setValue(this.group('shippingAddress').getRawValue(), {emitEvent: false});
    this.states.billingAddress = this.states.shippingAddress;
    this.statesLoading.billingAddress = this.statesLoading.shippingAddress;
    this.statesError.billingAddress = this.statesError.shippingAddress;
    this.updatePostalValidator('billingAddress');
  }

  /** Validate the current contact/address step before advancing. */
  nextStep(): void {
    if (this.activeStep < 1 || this.activeStep > 3) return;
    const step = this.activeStep;
    const form = this.group(this.groupNames[step - 1]);
    form.markAllAsTouched();
    if (form.invalid || (step === 2 && !this.addressReady('shippingAddress')) ||
        (step === 3 && !this.addressReady('billingAddress'))) return;
    this.finishStep(step);
  }

  /** Snapshot the existing values so edits can be cancelled. */
  editStep(step: number): void {
    if (this.submitting || this.submitted || this.editingStep !== null ||
        step < 1 || step > 4 || !this.completedSteps[step - 1] ||
        step === this.activeStep) return;
    this.checkoutState.clearDraft();
    this.paymentError = '';
    this.returnStep = this.activeStep;
    this.editSnapshot = {
      value: this.group(this.groupNames[step - 1]).getRawValue(),
      billing: this.group('billingAddress').getRawValue(),
      sameAddress: this.sameAddress
    };
    this.editingStep = step;
    this.activeStep = step;
  }

  /** Restore the saved snapshot and refresh address lookups if needed. */
  cancelEdit(): void {
    if (this.editingStep === null || !this.editSnapshot) return;
    const snapshot = this.editSnapshot;
    this.sameAddress = snapshot.sameAddress;
    this.group(this.groupNames[this.editingStep - 1]).reset(snapshot.value, {emitEvent: false});
    this.group('billingAddress').reset(snapshot.billing, {emitEvent: false});
    if (this.editingStep === 2 || this.editingStep === 3) {
      this.loadStates('shippingAddress');
      if (!this.sameAddress) this.loadStates('billingAddress');
      else this.syncBilling();
    }
    this.paymentError = '';
    this.activeStep = this.returnStep;
    this.editingStep = null;
    this.editSnapshot = null;
    this.saveCheckoutDraft();
    this.focusPlaceOrder();
  }

  /** Return to an earlier completed step. */
  previousStep(): void {
    if (this.editingStep !== null) { this.cancelEdit(); return; }
    if (this.activeStep > 1) this.editStep(this.activeStep - 1);
  }

  /** Confirm demo card details locally; never send card data to Purchase API. */
  confirmPaymentMethod(): void {
    if (this.activeStep !== 4 || this.submitted) return;
    const payment = this.group('creditCard');
    payment.markAllAsTouched();
    if (payment.invalid) return;
    this.paymentError = CheckoutValidators.paymentError(payment);
    if (this.paymentError) return;
    const value = payment.value;
    // Language-neutral, so it reads the same after a language switch.
    this.paymentSummary = `${value.cardType} •••• ${value.cardNumber.slice(-4)}`;
    this.paymentError = '';
    // The demo confirmation is sufficient; discard raw card fields immediately.
    payment.reset({}, {emitEvent: false});
    this.finishStep(4);
  }

  /** Mark a step complete and open the next unfinished step. */
  private finishStep(step: number): void {
    this.completedSteps[step - 1] = true;
    if (this.sameAddress) this.syncBilling();
    this.editingStep = null;
    this.editSnapshot = null;
    const next = this.completedSteps.findIndex(done => !done);
    this.activeStep = next === -1 ? 0 : next + 1;
    this.saveCheckoutDraft();
    this.focusPlaceOrder();
  }

  /** Permit submission only after all steps and validations pass. */
  get canPlaceOrder(): boolean {
    return this.cartService.isCartReady && this.activeStep === 0 && this.editingStep === null &&
      this.completedSteps.every(Boolean) && this.totalQuantity > 0 &&
      !this.submitted && !this.submitting && !!this.checkoutFormGroup &&
      this.group('customer').valid && this.group('shippingAddress').valid &&
      this.group('billingAddress').valid && !!this.paymentSummary && !this.paymentError &&
      this.addressReady('shippingAddress') && this.addressReady('billingAddress');
  }

  /** Bind a completed draft to the exact cart contents, not just its total. */
  private cartFingerprint(): string {
    return JSON.stringify(this.cartService.cartItems.map(item =>
      [item.id, item.quantity, item.unitPrice]).sort((a, b) => a[0] - b[0]));
  }

  /** Save only a fully reviewed demo checkout. Used before login in V4.6.2. */
  private saveCheckoutDraft(): void {
    if (this.submitted || this.activeStep !== 0 || this.editingStep !== null ||
        !this.completedSteps.every(Boolean) || !this.paymentSummary ||
        this.totalQuantity <= 0 || !this.group('customer').valid ||
        !this.addressReady('shippingAddress') || !this.addressReady('billingAddress')) {
      this.checkoutState.clearDraft();
      return;
    }
    this.checkoutState.saveDraft({
      customer: this.group('customer').getRawValue(),
      shippingAddress: this.group('shippingAddress').getRawValue(),
      billingAddress: this.group('billingAddress').getRawValue(),
      sameAddress: this.sameAddress,
      demoPaymentSummary: this.paymentSummary,
      cartFingerprint: this.cartFingerprint()
    });
  }

  /** Restore the completed draft without triggering country-change resets. */
  private restoreCheckoutDraft(): void {
    const draft = this.checkoutState.takeDraft(this.cartFingerprint());
    if (!draft || this.totalQuantity <= 0) return;
    this.group('customer').patchValue(draft.customer, {emitEvent: false});
    this.group('shippingAddress').patchValue(draft.shippingAddress, {emitEvent: false});
    this.group('billingAddress').patchValue(draft.billingAddress, {emitEvent: false});
    this.sameAddress = draft.sameAddress;
    this.paymentSummary = draft.demoPaymentSummary;
    this.completedSteps = [true, true, true, true];
    this.activeStep = 0;
    // Lookup membership and postal validators must be checked again.
    this.loadStates('shippingAddress');
    if (!this.sameAddress) this.loadStates('billingAddress');
    else this.syncBilling();
  }

  /** Move keyboard focus to the final order action or summary. */
  private focusPlaceOrder(): void {
    if (this.activeStep !== 0 || this.submitted) return;
    this.cdr.detectChanges();
    // Even with an empty cart, show the summary and its explanation.
    const target = this.canPlaceOrder
      ? this.placeOrderButton?.nativeElement
      : this.orderSummary?.nativeElement;
    target?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    target?.focus({ preventScroll: true });
  }

  /** Expose expiration validation to the payment template. */
  get expirationPassed(): boolean {
    const payment = this.group('creditCard').value;
    return !!payment.expirationMonth && !!payment.expirationYear && !this.isExpirationValid();
  }

  private isExpirationValid(): boolean {
    return CheckoutValidators.isExpirationValid(this.group('creditCard'));
  }

  // ---------------------------------------------------------------------------
  // Purchase mapping: collect only fields required by the backend API.
  // Extend the DTO and these methods together when the API contract changes.
  // ---------------------------------------------------------------------------

  /** Read customer contact details from the reactive form. */
  private getCustomer(): PurchaseRequest['customer'] {
    const value = this.group('customer').getRawValue();
    return {
      firstName: value.firstName.trim(),
      lastName: value.lastName.trim(),
      email: value.email.trim()
    };
  }

  /** Map either address form into the same API address structure. */
  private purchaseAddress(name: AddressGroup): PurchaseRequest['shippingAddress'] {
    const value = this.group(name).getRawValue();
    return {
      street: value.street.trim(),
      city: value.city.trim(),
      state: value.state,
      country: this.countryName(value.country),
      zipCode: value.zipCode.trim()
    };
  }

  /** Convert each cart item into an order item; omit UI-only fields. */
  private getOrderItems(): PurchaseRequest['orderItems'] {
    return this.cartService.cartItems.map(item => ({
      productId: item.id,
      imageUrl: item.imageUrl,
      quantity: item.quantity,
      unitPrice: item.unitPrice
    }));
  }

  /** Client-side sanity checks; the server must validate independently. */
  private hasValidOrderItems(items: PurchaseRequest['orderItems']): boolean {
    return items.length > 0 && items.every(item =>
      Number.isSafeInteger(item.productId) && item.productId > 0 &&
      Number.isSafeInteger(item.quantity) && item.quantity > 0 &&
      Number.isFinite(item.unitPrice) && item.unitPrice >= 0);
  }

  /** Compute display/request totals from the same snapshot of order items.
   *  The backend must calculate authoritative prices, inventory and totals.
   */
  private getOrder(items: PurchaseRequest['orderItems']): PurchaseRequest['order'] {
    return {
      totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
      totalPrice: Math.round(items.reduce((sum, item) =>
        sum + item.quantity * item.unitPrice, 0) * 100) / 100,
      // Prices stay in USD; the server records this currency with its own daily rate.
      currency: this.currency.display.currency
    };
  }

  /** Assemble the request explicitly. Never include the creditCard form.
   *  Future shipping options or promotions should be mapped here only after
   *  the backend contract supports them.
   */
  private createPurchaseRequest(items: PurchaseRequest['orderItems']): PurchaseRequest {
    return {
      customer: this.getCustomer(),
      shippingAddress: this.purchaseAddress('shippingAddress'),
      billingAddress: this.purchaseAddress('billingAddress'),
      order: this.getOrder(items),
      orderItems: items
    };
  }

  // ---------------------------------------------------------------------------
  // Submission workflow: validate, send, and handle the server response.
  // ---------------------------------------------------------------------------


/**
 * Validate checkout and verify authentication
 * before submitting the purchase.
 */
async onSubmit(): Promise<void> {

    // Prevent invalid or repeated submissions.
    if (!this.canPlaceOrder || this.submitting) {
        return;
    }

    // Clear previous order errors.
    this.orderError = '';

    // Validate shopping cart items.
    const items = this.getOrderItems();

    if (!this.hasValidOrderItems(items)) {

        this.orderError = 'checkout.error.invalidItems';

        return;
    }

    // Prevent repeated clicks during authentication.
    this.submitting = true;

    try {

        // Check the current Okta authentication state.
        const isAuthenticated =
            await this.oktaAuth.isAuthenticated();

        // Guest customer must sign in first.
        if (!isAuthenticated) {

            // Preserve completed checkout information.
            this.saveCheckoutDraft();

            // Remember the checkout destination.
            this.oktaAuth.setOriginalUri('/checkout');

            // Navigate internally without reloading Angular.
            const navigated = await this.router.navigate(
                ['/login'],
                {
                    queryParams: {
                        returnUrl: '/checkout'
                    }
                }
            );

            if (!navigated) {
                this.orderError = 'checkout.error.loginPage';
            }

            this.submitting = false;

            // Stop execution. Do not submit the purchase.
            return;
        }

        // Release the authentication-check lock.
        this.submitting = false;

        // Continue only when checkout is still valid.
        if (!this.canPlaceOrder) {
            return;
        }

        // Submit the authenticated customer's purchase.
        this.submitPurchase();

    } catch {

        this.submitting = false;

        this.orderError = 'checkout.error.loginStatus';
    }
}


/**
 * Build and submit the purchase request.
 *
 * This method is called only after the customer
 * has successfully passed the authentication check.
 */
private submitPurchase(): void {

    // Prevent duplicate purchase requests.
    if (!this.canPlaceOrder || this.submitting) {
        return;
    }

    this.orderError = '';

    // Retrieve the latest shopping cart items.
    const items = this.getOrderItems();

    // Validate the current cart before submission.
    if (!this.hasValidOrderItems(items)) {

        this.orderError = 'checkout.error.invalidItems';

        return;
    }

    // Build the purchase request for Spring Boot.
    const purchase = this.createPurchaseRequest(items);

    /**
     * Capture product display names before the request
     * and before the shopping cart is cleared.
     *
     * These items are used by the order confirmation page.
     */
    const displayItems = items.map(item => ({

        ...item,

        name: this.cartService.cartItems.find(
            cart => cart.id === item.productId
        )?.name || `Product #${item.productId}`

    }));

    // Disable repeated clicks while submitting.
    this.submitting = true;

    // Send the purchase request to Spring Boot.
    this.subscriptions.add(

        this.checkoutService.placeOrder(purchase)

            .pipe(

                // Release the submission lock after completion.
                finalize(() => {
                    this.submitting = false;
                })

            )

            .subscribe({

                // Process the successful purchase response.
                next: response => {

                    this.handleOrderSuccess(
                        response,
                        purchase,
                        displayItems
                    );

                },

                // Preserve checkout and cart when submission fails.
                error: (error: HttpErrorResponse) => {

                    this.handleOrderError(error);

                }

            })

    );
}

  /** Confirm success only when the API returns a non-empty tracking number. */
  private handleOrderSuccess(response: PurchaseResponse, purchase: PurchaseRequest,
                             displayItems: OrderConfirmation['items']): void {
    this.submitting = false;
    if (typeof response?.orderTrackingNumber !== 'string' || !response.orderTrackingNumber.trim()) {
      this.orderError = 'checkout.error.notConfirmed';
      return;
    }

    this.checkoutState.clearDraft();
    this.orderTrackingNumber = response.orderTrackingNumber;
    // Preserve the submitted totals before resetting the shopping cart.
    this.placedTotalPrice = purchase.order.totalPrice;
    this.placedTotalQuantity = purchase.order.totalQuantity;
    this.submitted = true;
    this.group('creditCard').reset();
    this.editSnapshot = null;
    // Preserve a display-only snapshot before clearing the shopping cart.
    this.confirmationService.setOrderConfirmation({
      orderTrackingNumber: response.orderTrackingNumber,
      confirmedAt: new Date(),
      recipient: `${purchase.customer.firstName} ${purchase.customer.lastName}`,
      shippingAddress: { ...purchase.shippingAddress },
      items: displayItems,
      totalQuantity: purchase.order.totalQuantity,
      totalPrice: purchase.order.totalPrice,
      // Show the order at the rate the server recorded; fall back to the rate on screen.
      currency: response.currency ?? this.currency.display.currency,
      exchangeRate: response.exchangeRate ?? this.currency.display.rate
    });
    this.resetCart();
    // Navigate only after the server has acknowledged the purchase.
    void this.router.navigate(['/order-confirmation'], { replaceUrl: true });
  }

  /** Keep the cart on failure. Do not automatically retry a purchase POST. */
  private handleOrderError(error: HttpErrorResponse): void {
    this.submitting = false;
    this.orderError = error.status === 400
      ? 'checkout.error.rejected'
      : error.status === 409
      ? 'checkout.error.conflict'
      : 'checkout.error.unknown';
  }

  /** Clear cart only after confirmed success and notify cart subscribers. */
  private resetCart(): void {
    this.cartService.clearCart();
  }

  /** Release form, lookup and HTTP subscriptions when leaving checkout. */
  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}
