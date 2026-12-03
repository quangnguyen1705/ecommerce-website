import { Component } from '@angular/core';

/** Store layout component; business logic stays in existing services. */
@Component({
  selector: 'app-store-header',
  templateUrl: './store-header.component.html',
  styleUrls: ['./store-header.component.css']
})
export class StoreHeaderComponent { readonly year = new Date().getFullYear(); }
