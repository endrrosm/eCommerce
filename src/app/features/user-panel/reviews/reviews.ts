import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { ReviewsService, UserReview } from '../../../core/services/reviews';

@Component({
  selector: 'app-user-reviews',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './reviews.html',
  styleUrls: ['./reviews.css']
})
export class ReviewsComponent implements OnInit {
  reviews: UserReview[] = [];

  constructor(
    private cdr: ChangeDetectorRef,
    private reviewsService: ReviewsService,
  ) {}

  ngOnInit(): void {
    this.reviewsService.getMyReviews().subscribe({
      next: (reviews) => {
        this.reviews = reviews;
        this.cdr.detectChanges();
      },
      error: () => {
        this.reviews = [];
        this.cdr.detectChanges();
      }
    });
  }

  getStars(starRating: number): boolean[] {
    return Array.from({ length: 5 }, (_, index) => index < starRating);
  }
}
