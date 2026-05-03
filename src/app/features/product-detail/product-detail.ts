import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth';
import { CartService } from '../../core/services/cart';
import { FormsModule } from '@angular/forms';
import { NotificationService } from '../../core/services/notification';
import { WishlistService } from '../../core/services/wishlist';
import { ProductReview, ProductService, StoreProduct } from '../../core/services/products';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './product-detail.html',
  styleUrls: ['./product-detail.css']
})
export class ProductDetailComponent implements OnInit {
  product?: StoreProduct;
  reviews: ProductReview[] = [];
  reviewRating = 5;
  reviewComment = '';
  isSubmittingReview = false;
  private currentProductIdentifier = '';

  constructor(
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private authService: AuthService,
    private productService: ProductService,
    private notificationService: NotificationService,
    public cartService: CartService,
    public wishlistService: WishlistService
  ) {}

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      const productIdentifier = params.get('id')?.trim() ?? '';
      this.currentProductIdentifier = productIdentifier;

      if (!productIdentifier) {
        this.product = undefined;
        this.reviews = [];
        this.cdr.detectChanges();
        return;
      }

      this.loadProduct(productIdentifier);
    });
  }

  submitReview() {
    if (!this.product?.id) {
      return;
    }

    if (!this.currentUser) {
      this.notificationService.showToast('Please sign in to leave a review.', 'warning');
      return;
    }

    if (this.reviewRating < 1 || this.reviewRating > 5) {
      this.notificationService.showToast('Please choose a rating between 1 and 5.', 'warning');
      return;
    }

    this.isSubmittingReview = true;
    this.productService.submitReview(this.product.id, {
      starRating: this.reviewRating,
      comment: this.reviewComment,
    }).subscribe({
      next: () => {
        this.reviewComment = '';
        this.reviewRating = 5;
        this.notificationService.showToast('Your review has been saved.', 'success');
        this.loadProduct(this.currentProductIdentifier);
      },
      error: (error) => {
        const message = error?.error?.message || 'Your review could not be saved.';
        this.notificationService.showToast(message, 'danger');
        this.isSubmittingReview = false;
        this.cdr.detectChanges();
      }
    });
  }

  setReviewRating(rating: number) {
    this.reviewRating = rating;
  }

  get currentUser() {
    return this.authService.currentUserValue;
  }

  get canLeaveReview() {
    return !!this.currentUser && !this.isRestrictedCommerceUser;
  }

  get selectedReviewStars() {
    return [1, 2, 3, 4, 5];
  }

  private loadProduct(productIdentifier: string) {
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

  get isRestrictedCommerceUser(): boolean {
    return this.authService.isCorporateUser() || this.authService.isAdmin();
  }

  private loadReviews(productId: number) {
    this.productService.getProductReviews(productId).subscribe({
      next: (reviews) => {
        this.reviews = reviews;
        this.isSubmittingReview = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.reviews = [];
        this.isSubmittingReview = false;
        this.cdr.detectChanges();
      },
    });
  }
}
