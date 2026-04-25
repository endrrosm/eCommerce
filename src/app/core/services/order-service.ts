import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface OrderItem {
  id: number;
  productId: number;
  productSku: string;
  productName: string;
  productImageUrl: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  status: string;
  grandTotal: number;
  currency: string;
  createdAt: string;
  shippingFullName: string;
  shippingAddressLine1: string;
  shippingCity: string;
  items: OrderItem[];
}

export interface OrderRequest {
  userId: number;
  grandTotal: number;
  currency: string;
  shippingFullName: string;
  shippingAddressLine1: string;
  shippingCity: string;
  items: OrderItemRequest[];
}

export interface OrderItemRequest {
  productId: number;
  productSku: string;
  productName: string;
  productImageUrl: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private apiUrl = 'http://localhost:8080/api/orders';

  constructor(private http: HttpClient) {}

  getUserOrders(userId: number): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiUrl}/user/${userId}`);
  }

  createOrder(orderData: OrderRequest): Observable<Order> {
    return this.http.post<Order>(this.apiUrl, orderData);
  }
}
