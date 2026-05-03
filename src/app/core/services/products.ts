import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable, shareReplay, tap } from 'rxjs';

interface ApiPage<T> {
  content: T[];
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

interface ApiCategory {
  id: number;
  name: string;
  parentId: number | null;
}

interface ApiProduct {
  id: number;
  categoryId: number;
  slug: string;
  name: string;
  shortDescription: string | null;
  brand: string | null;
  price: number;
  imageUrl: string | null;
  stockQuantity: number;
  averageRating: number | null;
  reviewCount: number;
}

interface ApiProductReview {
  id: number;
  starRating: number;
  comment: string | null;
  createdAt: string;
  firstName: string | null;
  lastName: string | null;
  purchased: number | boolean | null;
}

export interface StoreProduct {
  id: number;
  categoryId: number;
  slug: string;
  category: string;
  name: string;
  description: string;
  brand: string;
  imageUrl: string;
  price: number;
  stockQuantity: number;
  averageRating: number;
  reviewCount: number;
}

export interface ProductReview {
  id: number;
  starRating: number;
  comment: string;
  createdAt: string;
  reviewerName: string;
  purchased: boolean;
}

export interface ProductReviewPayload {
  starRating: number;
  comment: string;
}

export interface ProductCategoryOption {
  id: number;
  name: string;
  parentId: number | null;
}

export interface ProductListResponse {
  products: StoreProduct[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly apiBaseUrl = 'http://localhost:8080/api';
  private categoriesRequest$?: Observable<ApiCategory[]>;
  private categoryLookup = new Map<number, string>();

  constructor(private http: HttpClient) {}

  getProducts(filters?: {
    categoryId?: number | null;
    searchTerm?: string;
    page?: number;
    size?: number;
    sort?: string;
  }): Observable<ProductListResponse> {
    let params = new HttpParams()
      .set('page', String(filters?.page ?? 0))
      .set('size', String(filters?.size ?? 40))
      .set('sort', filters?.sort ?? 'default');

    if (filters?.categoryId != null) {
      params = params.set('categoryId', String(filters.categoryId));
    }

    if (filters?.searchTerm?.trim()) {
      params = params.set('searchTerm', filters.searchTerm.trim());
    }

    return this.http
      .get<ApiPage<ApiProduct>>(`${this.apiBaseUrl}/products`, { params })
      .pipe(
        map((page) => {
        return {
          products: page.content.map((product) => this.mapProduct(product)),
          page: page.number,
          size: page.size,
          totalElements: page.totalElements,
          totalPages: page.totalPages,
          first: page.first,
          last: page.last,
        };
        }),
      );
  }

  getProductById(id: number): Observable<StoreProduct> {
    return this.http
      .get<ApiProduct>(`${this.apiBaseUrl}/products/${id}`)
      .pipe(map((product) => this.mapProduct(product)));
  }

  getProductBySlug(slug: string): Observable<StoreProduct> {
    return this.http
      .get<ApiProduct>(`${this.apiBaseUrl}/products/slug/${slug}`)
      .pipe(map((product) => this.mapProduct(product)));
  }

  getProductReviews(productId: number): Observable<ProductReview[]> {
    return this.http
      .get<ApiProductReview[]>(`${this.apiBaseUrl}/products/${productId}/reviews`)
      .pipe(
        map((reviews) =>
          reviews.map((review) => ({
            id: review.id,
            starRating: review.starRating ?? 0,
            comment: review.comment?.trim() || '',
            createdAt: review.createdAt,
            reviewerName: [review.firstName?.trim(), review.lastName?.trim()].filter(Boolean).join(' ') || 'Anonymous',
            purchased: !!review.purchased,
          })),
        ),
      );
  }

  submitReview(productId: number, payload: ProductReviewPayload): Observable<void> {
    return this.http.post<void>(`${this.apiBaseUrl}/products/${productId}/reviews`, payload);
  }

  getCategoryOptions(): Observable<ProductCategoryOption[]> {
    return this.getCategories().pipe(
      map((categories) =>
        categories.map((category) => ({
          id: category.id,
          name: category.name,
          parentId: category.parentId,
        })),
      ),
    );
  }

  private getCategories(): Observable<ApiCategory[]> {
    if (!this.categoriesRequest$) {
      this.categoriesRequest$ = this.http
        .get<ApiCategory[]>(`${this.apiBaseUrl}/categories`)
        .pipe(tap((categories) => (this.categoryLookup = this.createCategoryLookup(categories))))
        .pipe(shareReplay(1));
    }

    return this.categoriesRequest$;
  }

  private createCategoryLookup(categories: ApiCategory[]): Map<number, string> {
    return new Map(categories.map((category) => [category.id, category.name]));
  }

  private mapProduct(product: ApiProduct): StoreProduct {
    const imageUrl = product.imageUrl?.trim() || 'https://placehold.co/600x600?text=Product';
    const description = product.shortDescription?.trim() || `${product.name} is available in our catalog.`;

    return {
      id: product.id,
      categoryId: product.categoryId,
      slug: product.slug,
      category: this.categoryLookup.get(product.categoryId) ?? 'Uncategorized',
      name: product.name,
      description,
      brand: product.brand?.trim() || 'Generic',
      imageUrl,
      price: Number(product.price),
      stockQuantity: product.stockQuantity,
      averageRating: Number(product.averageRating ?? 0),
      reviewCount: Number(product.reviewCount ?? 0),
    };
  }
}
