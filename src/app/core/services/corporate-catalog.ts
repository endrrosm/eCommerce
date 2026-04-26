import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export interface CorporateCatalogCategory {
  id: number;
  name: string;
}

export interface CorporateCatalogProduct {
  id: number;
  categoryId: number;
  categoryName: string;
  sku: string;
  slug: string;
  name: string;
  shortDescription: string | null;
  brand: string | null;
  price: number;
  stockQuantity: number;
  lowStockThreshold: number;
  currency: string;
  isActive: boolean;
  imageUrl: string | null;
}

export interface CorporateCatalogProductPayload {
  categoryId: number;
  sku: string;
  name: string;
  shortDescription: string;
  brand: string;
  price: number;
  stockQuantity: number;
  lowStockThreshold: number;
  currency: string;
  isActive: boolean;
  imageUrl: string;
}

@Injectable({
  providedIn: 'root',
})
export class CorporateCatalogService {
  private readonly apiBaseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  getCatalog() {
    return firstValueFrom(
      this.http.get<CorporateCatalogProduct[]>(`${this.apiBaseUrl}/corporate/catalog`),
    );
  }

  getCategories() {
    return firstValueFrom(
      this.http.get<CorporateCatalogCategory[]>(`${this.apiBaseUrl}/categories`),
    );
  }

  createProduct(payload: CorporateCatalogProductPayload) {
    return firstValueFrom(
      this.http.post<CorporateCatalogProduct>(`${this.apiBaseUrl}/corporate/catalog`, payload),
    );
  }

  updateProduct(productId: number, payload: CorporateCatalogProductPayload) {
    return firstValueFrom(
      this.http.put<CorporateCatalogProduct>(`${this.apiBaseUrl}/corporate/catalog/${productId}`, payload),
    );
  }

  deleteProduct(productId: number) {
    return firstValueFrom(
      this.http.delete<void>(`${this.apiBaseUrl}/corporate/catalog/${productId}`),
    );
  }
}
