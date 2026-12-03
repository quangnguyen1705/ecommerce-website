import { Component } from '@angular/core';

/** Store layout component; business logic stays in existing services. */
@Component({
  selector: 'app-store-footer',
  templateUrl: './store-footer.component.html',
  styleUrls: ['./store-footer.component.css']
})
export class StoreFooterComponent { readonly year = new Date().getFullYear(); }
