
import { Injectable } from '@angular/core';

import { OrderConfirmation }
    from '../dto/order-confirmation';

@Injectable({
    providedIn: 'root'
})
export class OrderConfirmationService {

    /**
     * Store the latest confirmed order in application memory.
     */
    private confirmedOrder: OrderConfirmation | null = null;

    constructor() {}

    /**
     * Save order details after a successful purchase.
     *
     * @param order Confirmed order information.
     */
    setOrderConfirmation(order: OrderConfirmation): void {

        this.confirmedOrder = order;

    }

    /**
     * Retrieve the latest confirmed order.
     *
     * @returns Confirmed order or null.
     */
    getOrderConfirmation(): OrderConfirmation | null {

        return this.confirmedOrder;

    }

    /**
     * Clear the confirmation data when it is no longer needed.
     */
    clearOrderConfirmation(): void {

        this.confirmedOrder = null;

    }
}
