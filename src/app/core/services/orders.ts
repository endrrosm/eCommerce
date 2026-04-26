import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

export interface ApiOrderItem {
  productImageUrl: string | null;
  productName: string;
  productSku: string | null;
  quantity: number;
  unitPrice: number;
}

export interface ApiOrder {
  orderNumber: string;
  createdAt: string;
  grandTotal: number;
  status: string;
  items: ApiOrderItem[];
}

export interface OrderItemView {
  imageUrl: string;
  name: string;
  subtitle: string;
  price: number;
  quantity: number;
}

export interface OrderView {
  id: string;
  date: Date;
  total: number;
  status: string;
  items: OrderItemView[];
}

@Injectable({
  providedIn: 'root',
})
export class OrdersService {
  private readonly apiBaseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  getUserOrders(userId: number): Observable<OrderView[]> {
    return this.http.get<ApiOrder[]>(`${this.apiBaseUrl}/orders/user/${userId}`).pipe(
      map((orders) =>
        orders.map((order) => ({
          id: order.orderNumber,
          date: new Date(order.createdAt),
          total: order.grandTotal,
          status: order.status,
          items: (order.items ?? []).map((item) => ({
            imageUrl: item.productImageUrl || 'https://via.placeholder.com/50x50?text=No+Image',
            name: item.productName,
            subtitle: item.productSku ? `SKU: ${item.productSku} - Adet: ${item.quantity}` : `Adet: ${item.quantity}`,
            price: item.unitPrice,
            quantity: item.quantity,
          })),
        })),
      ),
    );
  }
}
