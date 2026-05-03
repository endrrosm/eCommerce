import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../../core/services/cart';
import { RouterModule } from '@angular/router';
import { WishlistService } from '../../../core/services/wishlist';
import { AuthService } from '../../../core/services/auth';
import { StoreProduct } from '../../../core/services/products';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './product-card.html',
  styleUrls: ['./product-card.css'],
})
export class ProductCard {
  @Input({ required: true }) product!: StoreProduct;

  constructor(
    public cartService: CartService,
    public wishlistService: WishlistService,
    private authService: AuthService,
  ) {}

  addToCart(event: Event, product: StoreProduct) {
    event.stopPropagation();
    this.cartService.addToCart(product);
  }

  toggleFavorite(event: Event, product: StoreProduct) {
    event.stopPropagation();
    this.wishlistService.toggleWishlist(product);
  }

  get roundedRating(): number {
    return Math.round(this.product.averageRating);
  }

  get isCorporateUser(): boolean {
    return this.authService.isCorporateUser();
  }

  get isRestrictedCommerceUser(): boolean {
    return this.authService.isCorporateUser() || this.authService.isAdmin();
  }
}
