import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MOCK_PRODUCTS } from '../../../core/data/mock-products';

export interface Order {
  id: string;
  date: Date;
  total: number;
  status: 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';
  items: any[];
}

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './orders.html',
  styleUrls: ['./orders.css']
})
export class OrdersComponent implements OnInit {
  orders: Order[] = [];

  ngOnInit() {
    // Mock verilerle sahte siparişler oluşturalım
    this.orders = [
      {
        id: 'ORD-2026-001',
        date: new Date('2026-03-15'),
        total: 149.98,
        status: 'Delivered',
        items: [MOCK_PRODUCTS[0], MOCK_PRODUCTS[4]] // Kulaklık ve Su Şişesi
      },
      {
        id: 'ORD-2026-005',
        date: new Date('2026-04-02'),
        total: 89.90,
        status: 'Shipped',
        items: [MOCK_PRODUCTS[3]] // Klavye
      }
    ];
  }

  // Duruma göre renk veren yardımcı fonksiyon
  getStatusClass(status: string) {
    switch (status) {
      case 'Delivered': return 'bg-success-subtle text-success border-success-subtle';
      case 'Shipped': return 'bg-info-subtle text-info border-info-subtle';
      case 'Pending': return 'bg-warning-subtle text-warning border-warning-subtle';
      case 'Cancelled': return 'bg-danger-subtle text-danger border-danger-subtle';
      default: return 'bg-secondary-subtle text-secondary';
    }
  }
}
