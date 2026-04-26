import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { AuthService } from './auth';

export interface AiChatResponse {
  answer: string;
  blocked: boolean;
  reason: string | null;
  products: AiProductCard[];
}

export interface AiProductCard {
  slug: string;
  name: string;
  brand: string;
  categoryName: string;
  shortDescription: string;
  price: number;
  currency: string;
  imageUrl: string;
  averageRating: number | null;
  reviewCount: number;
  stockQuantity: number | null;
}

@Injectable({
  providedIn: 'root',
})
export class AiChatService {
  private readonly apiBaseUrl = 'http://localhost:8080/api';

  constructor(
    private http: HttpClient,
    private authService: AuthService,
  ) {}

  sendMessage(query: string): Observable<AiChatResponse> {
    return this.http.post<AiChatResponse>(`${this.apiBaseUrl}/ai/chat`, {
      query,
      userId: this.authService.currentUserValue?.id ?? null,
    });
  }
}
