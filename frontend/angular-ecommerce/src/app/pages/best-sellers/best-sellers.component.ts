import { Component } from '@angular/core';
/** Dedicated public best-seller page reusing the recommendation engine. */
@Component({ selector:'app-best-sellers', template: `<div class="fn-best-page"><a routerLink="/">Home</a><app-recommendation mode="POPULAR_PRODUCTS" [limit]="20" [showScores]="true"></app-recommendation></div>`, styles:['.fn-best-page { width:100%; max-width:none; margin:0; padding:24px 28px; }'] })
export class BestSellersComponent {}
