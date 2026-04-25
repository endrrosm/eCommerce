import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router'; // routerLink için eklendi
import { OrderService, Order } from '../../../core/services/order-service';
import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterModule], // RouterModule eklendi
  templateUrl: './orders.html',
  styleUrls: ['./orders.css']
})
export class OrdersComponent implements OnInit {
  orders: Order[] = [];
  isLoading: boolean = true;
  expandedOrderId: number | null = null;

  constructor(
    private orderService: OrderService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      const currentUserId = user?.user_id || user?.id || 30738;

      if (currentUserId) {
        this.loadMyOrders(currentUserId);
      } else {
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadMyOrders(userId: number) {
    this.orderService.getUserOrders(userId).subscribe({
      next: (data) => {
        // Gelen veriyi diziye çevir
        let orderList = Array.isArray(data) ? data : [data];

        // YENİ EKLENEN KISIM: Tarihe göre yeniden eskiye (Desc) sıralama
        this.orders = orderList.sort((a, b) => {
          // Eğer tarih boş gelirse diye "0" (1970 yılı) yedeği ekliyoruz
          const dateA = new Date(a.createdAt || 0).getTime();
          const dateB = new Date(b.createdAt || 0).getTime();

          return dateB - dateA; // B'den A'yı çıkarmak = Yeniden Eskiye sıralar
        });

        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Siparişler çekilirken hata oluştu!", err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  toggleOrder(orderId: number) {
    if (this.expandedOrderId === orderId) {
      this.expandedOrderId = null;
    } else {
      this.expandedOrderId = orderId;
    }
    this.cdr.detectChanges();
  }

  getSafeCurrency(currency?: string): string {
    return currency ? currency : 'USD';
  }

  getStatusClass(status: string | undefined) {
    if (!status) return 'badge bg-secondary-subtle text-secondary';
    switch (status.toUpperCase()) {
      case 'DELIVERED': return 'badge bg-success-subtle text-success border border-success-subtle';
      case 'SHIPPED': return 'badge bg-info-subtle text-info border border-info-subtle';
      case 'PENDING': return 'badge bg-warning-subtle text-warning border border-warning-subtle';
      case 'CANCELLED': return 'badge bg-danger-subtle text-danger border border-danger-subtle';
      default: return 'badge bg-secondary-subtle text-secondary';
    }
  }

  trackOrder(orderNumber: string | undefined) {
    if (!orderNumber) return;
    alert(`Tracking shipment for order ${orderNumber}...`);
  }

  downloadInvoice(orderNumber: string | undefined) {
    if (!orderNumber) return;
    console.log(`Downloading invoice for: ${orderNumber}`);
  }
}
