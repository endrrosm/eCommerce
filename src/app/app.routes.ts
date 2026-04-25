import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home/home';
import { ProductDetailComponent } from './features/product-detail/product-detail';
import { CartPageComponent } from './features/cart-page/cart-page';
import { CheckoutComponent } from './features/checkout/checkout';
import { SuccessComponent } from './features/success/success';
import { LoginComponent } from './features/login/login';
import { AuthGuard } from './core/guards/auth-guard';
import { WishlistPageComponent } from './features/wishlist-page/wishlist-page';
import { UserPanelComponent } from './features/user-panel/user-panel';
import { ProfileComponent } from './features/user-panel/profile/profile';
import { OrdersComponent } from './features/user-panel/orders/orders';
import { AddressesComponent } from './features/user-panel/addresses/addresses';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'product/:id', component: ProductDetailComponent,},
  { path: 'checkout', component: CheckoutComponent, canActivate: [AuthGuard]},
  { path: 'cart', component: CartPageComponent},
  { path: 'success', component: SuccessComponent},
  { path: 'login', component: LoginComponent},
  { path: 'wishlist', component: WishlistPageComponent },
  {
    path: 'user',
    component: UserPanelComponent,
    canActivate: [AuthGuard],
    children: [
      { path: 'profile', component: ProfileComponent },
      { path: 'orders', component: OrdersComponent },
      { path: 'addresses', component: AddressesComponent },
      { path: '', redirectTo: 'profile', pathMatch: 'full' }
    ]
  }
];
