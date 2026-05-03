import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../../core/services/auth';
import { OrdersService, OrderView } from '../../../core/services/orders';
import { NotificationService } from '../../../core/services/notification';
import { ReviewsService, UserReview } from '../../../core/services/reviews';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './orders.html',
  styleUrls: ['./orders.css']
})
export class OrdersComponent implements OnInit {
  orders: OrderView[] = [];
  myReviews: UserReview[] = [];
  activeReviewProductId: number | null = null;
  reviewRating = 5;
  reviewComment = '';
  isSubmittingReview = false;

  constructor(
    private cdr: ChangeDetectorRef,
    private ordersService: OrdersService,
    private authService: AuthService,
    private reviewsService: ReviewsService,
    private notificationService: NotificationService
  ) {}

  ngOnInit() {
    const currentUser = this.authService.currentUserValue;
    if (!currentUser?.id) {
      this.orders = [];
      this.myReviews = [];
      return;
    }

    this.loadMyReviews();

    this.ordersService.getUserOrders(currentUser.id).subscribe({
      next: (orders) => {
        this.orders = orders;
        this.cdr.detectChanges();
      },
      error: () => {
        this.orders = [];
        this.cdr.detectChanges();
      }
    });
  }

  openReviewForm(productId: number) {
    this.activeReviewProductId = productId;
    const existingReview = this.findReviewForProduct(productId);
    this.reviewRating = existingReview?.starRating ?? 5;
    this.reviewComment = existingReview?.comment ?? '';
    this.cdr.detectChanges();
  }

  cancelReviewForm() {
    this.activeReviewProductId = null;
    this.reviewRating = 5;
    this.reviewComment = '';
    this.isSubmittingReview = false;
    this.cdr.detectChanges();
  }

  submitReview(productId: number) {
    if (this.reviewRating < 1 || this.reviewRating > 5) {
      this.notificationService.showToast('Lutfen 1 ile 5 arasinda bir puan secin.', 'warning');
      return;
    }

    this.isSubmittingReview = true;
    this.reviewsService.submitReview(productId, {
      starRating: this.reviewRating,
      comment: this.reviewComment.trim(),
    }).subscribe({
      next: () => {
        this.notificationService.showToast('Degerlendirmeniz kaydedildi.', 'success');
        this.loadMyReviews(() => this.openReviewForm(productId));
      },
      error: (error) => {
        const message = error?.error?.message || 'Degerlendirmeniz kaydedilemedi.';
        this.notificationService.showToast(message, 'danger');
        this.isSubmittingReview = false;
        this.cdr.detectChanges();
      }
    });
  }

  hasReview(productId: number): boolean {
    return !!this.findReviewForProduct(productId);
  }

  getReviewButtonLabel(productId: number): string {
    return this.hasReview(productId) ? 'Degerlendirmeyi Guncelle' : 'Degerlendir';
  }

  getStars(starRating: number): boolean[] {
    return Array.from({ length: 5 }, (_, index) => index < starRating);
  }

  getStatusClass(status: string) {
    switch (status) {
      case 'DELIVERED':
        return 'bg-success-subtle text-success border-success-subtle';
      case 'SHIPPED':
        return 'bg-info-subtle text-info border-info-subtle';
      case 'PROCESSING':
        return 'bg-primary-subtle text-primary border-primary-subtle';
      case 'PENDING':
        return 'bg-warning-subtle text-warning border-warning-subtle';
      case 'CANCELLED':
        return 'bg-danger-subtle text-danger border-danger-subtle';
      default:
        return 'bg-secondary-subtle text-secondary';
    }
  }

  getStatusLabel(status: string) {
    switch (status) {
      case 'DELIVERED':
        return 'Teslim Edildi';
      case 'SHIPPED':
        return 'Kargoda';
      case 'PROCESSING':
        return 'Hazirlaniyor';
      case 'PENDING':
        return 'Beklemede';
      case 'CANCELLED':
        return 'Iptal Edildi';
      default:
        return status;
    }
  }

  private loadMyReviews(onLoaded?: () => void) {
    this.reviewsService.getMyReviews().subscribe({
      next: (reviews) => {
        this.myReviews = reviews;
        this.isSubmittingReview = false;
        onLoaded?.();
        this.cdr.detectChanges();
      },
      error: () => {
        this.myReviews = [];
        this.isSubmittingReview = false;
        this.cdr.detectChanges();
      }
    });
  }

  private findReviewForProduct(productId: number): UserReview | undefined {
    return this.myReviews.find((review) => review.productId === productId);
  }
}
