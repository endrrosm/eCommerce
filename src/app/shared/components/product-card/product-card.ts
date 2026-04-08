import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../../core/services/cart';
import { RouterModule } from '@angular/router';
import { WishlistService } from '../../../core/services/wishlist';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './product-card.html',
  styleUrls: ['./product-card.css'],
})
export class ProductCard {
  @Input() product: any;

  constructor(
    public cartService: CartService,
    public wishlistService: WishlistService,
  ) {}

  addToCart(event: Event, product: any) {
    event.stopPropagation();
    this.cartService.addToCart(product);
  }

  toggleFavorite(event: Event, product: any) {
    event.stopPropagation();
    this.wishlistService.toggleWishlist(product);
  }
}
