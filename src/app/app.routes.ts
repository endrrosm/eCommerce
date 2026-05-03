import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home/home';
import { ProductDetailComponent } from './features/product-detail/product-detail';
import { CartPageComponent } from './features/cart-page/cart-page';
import { CheckoutComponent } from './features/checkout/checkout';
import { SuccessComponent } from './features/success/success';
import { LoginComponent } from './features/login/login';
import { AuthGuard } from './core/guards/auth-guard';
import { ShopperOnlyGuard } from './core/guards/shopper-only-guard';
import { WishlistPageComponent } from './features/wishlist-page/wishlist-page';
import { UserPanelComponent } from './features/user-panel/user-panel';
import { ProfileComponent } from './features/user-panel/profile/profile';
import { OrdersComponent } from './features/user-panel/orders/orders';
import { ReviewsComponent } from './features/user-panel/reviews/reviews';
import { CorporatePanelComponent } from './features/corporate-panel/corporate-panel';
import { AiChatbotComponent } from './shared/components/ai-chatbot/ai-chatbot';
import { ProductsPageComponent } from './features/products-page/products-page';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'products', component: ProductsPageComponent },
  { path: 'product/:id', component: ProductDetailComponent },
  { path: 'checkout', component: CheckoutComponent, canActivate: [AuthGuard, ShopperOnlyGuard] },
  { path: 'cart', component: CartPageComponent, canActivate: [ShopperOnlyGuard] },
  { path: 'success', component: SuccessComponent, canActivate: [ShopperOnlyGuard] },
  { path: 'login', component: LoginComponent },
  { path: 'wishlist', component: WishlistPageComponent, canActivate: [ShopperOnlyGuard] },
  { path: 'ai', component: AiChatbotComponent, canActivate: [AuthGuard], data: { allowedRoles: ['INDIVIDUAL', 'SELLER', 'CORPORATE', 'CORPORATE_USER', 'BUSINESS', 'B2B'] } },
  {
    path: 'admin',
    component: CorporatePanelComponent,
    canActivate: [AuthGuard],
    data: { allowedRoles: ['ADMIN'], dashboardMode: 'admin' }
  },
  {
    path: 'corporate',
    component: CorporatePanelComponent,
    canActivate: [AuthGuard],
    data: { allowedRoles: ['SELLER', 'CORPORATE', 'CORPORATE_USER', 'BUSINESS', 'B2B'], dashboardMode: 'corporate' }
  },
  {
    path: 'user',
    component: UserPanelComponent,
    canActivate: [AuthGuard],
    children: [
      { path: 'profile', component: ProfileComponent },
      { path: 'orders', component: OrdersComponent },
      { path: 'reviews', component: ReviewsComponent },
      { path: '', redirectTo: 'profile', pathMatch: 'full' }
    ]
  }
];
