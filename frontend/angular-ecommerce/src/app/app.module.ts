import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ReactiveFormsModule } from '@angular/forms';
import { AppComponent } from './app.component';
import { HttpClientModule , HTTP_INTERCEPTORS } from '@angular/common/http';
import { Routes, RouterModule } from '@angular/router';

// Auth0 sign-in (hosted Universal Login).
import { AuthModule } from '@auth0/auth0-angular';
import { auth0Config } from './config/auth-config';
import { AuthInterceptor } from './interceptors/auth.interceptor';

import { OrderHistoryGuard } from './guards/order-history.guard';


// app-routing.module.ts
import { ProductListComponent } from './components/product-list/product-list.component';
import { ProductService } from './services/product.service';
import { ProductCategoryMenuComponent } from './components/product-category-menu/product-category-menu.component';
import { SearchComponent } from './components/search/search.component';
import { ProductDetailsComponent } from './components/product-details/product-details.component';
import { CartStatusComponent } from './components/cart-status/cart-status.component';
import { CartDetailsComponent } from './components/cart-details/cart-details.component';
import { CheckoutComponent } from './components/checkout/checkout.component';
import { OrderConfirmationComponent } from './components/order-confirmation/order-confirmation.component';
import { LoginComponent } from './components/login/login.component';
import { LoginCallbackComponent } from './components/login-callback/login-callback.component';
import { LoginStatusComponent } from './components/login-status/login-status.component';
import { OrderHistoryComponent } from './components/order-history/order-history.component';
import { RecommendationComponent } from './components/recommendation/recommendation.component';
import { ProductCardComponent } from './components/product-card/product-card.component';


// Public storefront layout and landing pages.
import { StoreHeaderComponent } from './layout/store-header/store-header.component';
import { StoreFooterComponent } from './layout/store-footer/store-footer.component';
import { HomeComponent } from './pages/home/home.component';
import { BestSellersComponent } from './pages/best-sellers/best-sellers.component';

// Languages and currencies.
import { I18nModule } from './i18n/i18n.module';

const routes: Routes =[
  {path: 'best-sellers', component: BestSellersComponent},
  // Private customer order history page.
  {path: 'order-history', component: OrderHistoryComponent, canActivate: [OrderHistoryGuard] },
  {path: 'login/callback', component: LoginCallbackComponent},
  {path: 'login', component: LoginComponent},
  {path: 'order-confirmation', component: OrderConfirmationComponent},
  {path: 'checkout', component: CheckoutComponent},
  {path: 'cart-details', component: CartDetailsComponent},
  {path: 'products/:id', component: ProductDetailsComponent},
  {path: 'search/:keyword', component: ProductListComponent},
  {path: 'category/:id', component: ProductListComponent},
  {path: 'category', component: ProductListComponent},
  {path: 'products', component: ProductListComponent},
  {path: '', component: HomeComponent, pathMatch: 'full'},
  {path: '**', redirectTo: '/products', pathMatch: 'full'}
];



@NgModule({
  declarations: [
    ProductCardComponent,
    AppComponent,
    ProductListComponent,
    ProductCategoryMenuComponent,
    SearchComponent,
    ProductDetailsComponent,
    CartStatusComponent,
    CartDetailsComponent,
    CheckoutComponent,
    OrderConfirmationComponent,
    LoginComponent,
    LoginCallbackComponent,
    LoginStatusComponent,
    OrderHistoryComponent,
    RecommendationComponent,
    StoreHeaderComponent,
    StoreFooterComponent,
    HomeComponent,
    BestSellersComponent
  ],
  imports: [
    RouterModule.forRoot(routes, { scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
    // The SDK starts only when IdentityService finds Auth0 configured.
    AuthModule.forRoot(auth0Config()),
    ReactiveFormsModule,
    BrowserModule,
    HttpClientModule,
    NgbModule,
    I18nModule
  ],
  providers: [
    ProductService,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
     multi: true
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
