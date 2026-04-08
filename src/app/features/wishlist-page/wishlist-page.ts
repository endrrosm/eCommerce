import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WishlistService } from '../../core/services/wishlist';
import { ProductCard } from '../../shared/components/product-card/product-card';

@Component({
  selector: 'app-wishlist-page',
  standalone: true,
  imports: [CommonModule, ProductCard],
  templateUrl: './wishlist-page.html'
})
export class WishlistPageComponent implements OnInit {
  items: any[] = [];

  constructor(private wishlistService: WishlistService) {}

  ngOnInit() {
    this.wishlistService.wishlistItems$.subscribe(data => this.items = data);
  }
}
