import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export interface AdminProduct {
  id: number;
  storeId: number;
  storeName: string;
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

export interface AdminStore {
  id: number;
  ownerId: number;
  ownerEmail: string | null;
  ownerName: string | null;
  name: string;
  productCount: number;
}

export interface AdminCategoryOption {
  id: number;
  name: string;
}

export interface AdminProductPayload {
  storeId: number | null;
  categoryId: number | null;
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

export interface AdminStorePayload {
  ownerId: number | null;
  name: string;
}

@Injectable({
  providedIn: 'root',
})
export class AdminManagementService {
  private readonly apiBaseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  getProducts() {
    return firstValueFrom(
      this.http.get<AdminProduct[]>(`${this.apiBaseUrl}/admin/products`),
    );
  }

  createProduct(payload: AdminProductPayload) {
    return firstValueFrom(
      this.http.post<AdminProduct>(`${this.apiBaseUrl}/admin/products`, payload),
    );
  }

  updateProduct(productId: number, payload: AdminProductPayload) {
    return firstValueFrom(
      this.http.put<AdminProduct>(`${this.apiBaseUrl}/admin/products/${productId}`, payload),
    );
  }

  deleteProduct(productId: number) {
    return firstValueFrom(
      this.http.delete<void>(`${this.apiBaseUrl}/admin/products/${productId}`),
    );
  }

  getStores() {
    return firstValueFrom(
      this.http.get<AdminStore[]>(`${this.apiBaseUrl}/admin/stores`),
    );
  }

  createStore(payload: AdminStorePayload) {
    return firstValueFrom(
      this.http.post<AdminStore>(`${this.apiBaseUrl}/admin/stores`, payload),
    );
  }

  updateStore(storeId: number, payload: AdminStorePayload) {
    return firstValueFrom(
      this.http.put<AdminStore>(`${this.apiBaseUrl}/admin/stores/${storeId}`, payload),
    );
  }

  deleteStore(storeId: number) {
    return firstValueFrom(
      this.http.delete<void>(`${this.apiBaseUrl}/admin/stores/${storeId}`),
    );
  }

  getCategories() {
    return firstValueFrom(
      this.http.get<AdminCategoryOption[]>(`${this.apiBaseUrl}/categories`),
    );
  }
}
