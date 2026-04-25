import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductService } from '../../core/services/product';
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
  reviews: any[] = [];
  isLoading: boolean = true;
  isLoadingReviews: boolean = true;
  isInWishlist: boolean = false;

  starsArray: number[] = [1, 2, 3, 4, 5];

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    public cartService: CartService,
    public wishlistService: WishlistService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    const productId = Number(this.route.snapshot.paramMap.get('id'));

    this.productService.getProductById(productId).subscribe({
      next: (data) => {
        this.product = data;
        this.isLoading = false;
        this.isInWishlist = this.wishlistService.isInWishlist(this.product.id);
        this.cdr.detectChanges();

        this.loadReviews(productId);
      },
      error: (error) => {
        console.error('API Error:', error);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadReviews(productId: number) {
    if(this.productService.getProductReviews) {
      this.productService.getProductReviews(productId).subscribe({
        next: (reviewData) => {
          this.reviews = (reviewData || []).map(r => {
            const fName = r.firstName || '';
            const lName = r.lastName || '';
            const fullName = (fName + ' ' + lName).trim() || 'Anonymous User';

            const initial = fName ? fName.charAt(0).toUpperCase() : 'U';

            return {
              ...r,
              rating: r.starRating || 0,
              customerName: fullName,
              avatarInitial: initial
            };
          });

          this.isLoadingReviews = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Yorumlar çekilirken hata:', err);
          this.isLoadingReviews = false;
          this.cdr.detectChanges();
        }
      });
    } else {
      this.isLoadingReviews = false;
      this.cdr.detectChanges();
    }
  }

  addToCart() {
    if (this.product && this.product.stockQuantity > 0) {
      this.cartService.addToCart(this.product);
    }
  }

  toggleWishlist() {
    if (this.product) {
      this.wishlistService.toggleWishlist(this.product);
      this.isInWishlist = !this.isInWishlist;
    }
  }
}
