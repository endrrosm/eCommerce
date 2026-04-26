import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth';
import { CartService } from '../../core/services/cart';
import { WishlistService } from '../../core/services/wishlist';
import { ProductReview, ProductService, StoreProduct } from '../../core/services/products';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './product-detail.html',
  styleUrls: ['./product-detail.css']
})
export class ProductDetailComponent implements OnInit {
  product?: StoreProduct;
  reviews: ProductReview[] = [];

  constructor(
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private authService: AuthService,
    private productService: ProductService,
    public cartService: CartService,
    public wishlistService: WishlistService
  ) {}

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      const productIdentifier = params.get('id')?.trim();

      if (!productIdentifier) {
        this.product = undefined;
        this.reviews = [];
        this.cdr.detectChanges();
        return;
      }

      const numericProductId = Number(productIdentifier);
      const request$ = Number.isNaN(numericProductId) || numericProductId <= 0
        ? this.productService.getProductBySlug(productIdentifier)
        : this.productService.getProductById(numericProductId);

      request$.subscribe({
        next: (product) => {
          this.product = product;
          this.loadReviews(product.id);
          this.cdr.detectChanges();
        },
        error: () => {
          this.product = undefined;
          this.reviews = [];
          this.cdr.detectChanges();
        },
      });
    });
  }

  get roundedAverageRating(): number {
    return Math.round(this.product?.averageRating ?? 0);
  }

  trackByReviewId(_: number, review: ProductReview): number {
    return review.id;
  }

  get isCorporateUser(): boolean {
    return this.authService.isCorporateUser();
  }

  private loadReviews(productId: number) {
    this.productService.getProductReviews(productId).subscribe({
      next: (reviews) => {
        this.reviews = reviews;
        this.cdr.detectChanges();
      },
      error: () => {
        this.reviews = [];
        this.cdr.detectChanges();
      },
    });
  }
}
