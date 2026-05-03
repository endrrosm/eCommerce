import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export type CorporateOrderStatus = 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export interface CorporateOrder {
  id: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  shippingCity: string;
  status: CorporateOrderStatus;
  grandTotal: number;
  currency: string;
  createdAt: string;
  itemCount: number;
  itemSummary: string;
}

@Injectable({
  providedIn: 'root',
})
export class CorporateOrdersService {
  private readonly apiBaseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  getRecentOrders(userId: number) {
    return firstValueFrom(
      this.http.get<CorporateOrder[]>(`${this.apiBaseUrl}/corporate/orders`, {
        params: { userId },
      }),
    );
  }

  updateOrderStatus(userId: number, orderId: number, status: CorporateOrderStatus) {
    return firstValueFrom(
      this.http.patch<CorporateOrder>(
        `${this.apiBaseUrl}/corporate/orders/${orderId}/status`,
        { status },
        { params: { userId } },
      ),
    );
  }
}
