import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

export interface UserReview {
  id: number;
  productId: number;
  productName: string;
  productImageUrl: string | null;
  starRating: number;
  comment: string | null;
  createdAt: string;
  purchased: boolean;
}

interface ApiUserReview {
  id: number;
  productId: number;
  productName: string;
  productImageUrl: string | null;
  starRating: number;
  comment: string | null;
  createdAt: string;
  purchased: number | boolean | null;
}

export interface ReviewPayload {
  starRating: number;
  comment: string;
}

@Injectable({
  providedIn: 'root',
})
export class ReviewsService {
  private readonly apiBaseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  getMyReviews(): Observable<UserReview[]> {
    return this.http.get<ApiUserReview[]>(`${this.apiBaseUrl}/products/reviews/mine`).pipe(
      map((reviews) =>
        reviews.map((review) => ({
          ...review,
          purchased: !!review.purchased,
        })),
      ),
    );
  }

  submitReview(productId: number, payload: ReviewPayload): Observable<void> {
    return this.http.post<void>(`${this.apiBaseUrl}/products/${productId}/reviews`, payload);
  }
}
