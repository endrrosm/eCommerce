import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MOCK_PRODUCTS } from '../../core/data/mock-products';
import { CartService } from '../../core/services/cart';
import { WishlistService } from '../../core/services/wishlist';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './product-detail.html',
  styleUrls: ['./product-detail.css']
})
export class ProductDetailComponent implements OnInit {
  product: any;

  constructor(
    private route: ActivatedRoute,
    public cartService: CartService,
    public wishlistService: WishlistService
  ) {}

  ngOnInit() {
    const productId = Number(this.route.snapshot.paramMap.get('id'));

    this.product = MOCK_PRODUCTS.find((p) => p.id === productId);
  }
}
