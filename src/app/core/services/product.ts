import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = 'http://localhost:8080/api/products';

  constructor(private http: HttpClient) { }

  getProducts(page: number = 0, size: number = 40, categoryId?: any, searchTerm?: string, sortParam: string = 'default'): Observable<any> {
    let url = `${this.apiUrl}?page=${page}&size=${size}`;

    if (categoryId && categoryId !== 'All') {
      url += `&categoryId=${categoryId}`;
    }

    if (searchTerm && searchTerm.trim() !== '') {
      url += `&searchTerm=${searchTerm}`;
    }

    if (sortParam && sortParam !== 'default') {
      url += `&sort=${sortParam}`;
    }

    return this.http.get<any>(url);
  }

  getProductById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  getCategories(): Observable<any[]> {
    const categoryUrl = this.apiUrl.replace('/products', '/categories');
    return this.http.get<any[]>(categoryUrl);
  }

  getProductReviews(productId: number): Observable<any[]> {
    return this.http.get<any[]>(`http://localhost:8080/api/products/${productId}/reviews`);
}
}
