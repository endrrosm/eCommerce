import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../../core/services/auth';
import { OrdersService, OrderView } from '../../../core/services/orders';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './orders.html',
  styleUrls: ['./orders.css']
})
export class OrdersComponent implements OnInit {
  orders: OrderView[] = [];

  constructor(
    private cdr: ChangeDetectorRef,
    private ordersService: OrdersService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    const currentUser = this.authService.currentUserValue;
    if (!currentUser?.id) {
      this.orders = [];
      return;
    }

    this.ordersService.getUserOrders(currentUser.id).subscribe({
      next: (orders) => {
        this.orders = orders;
        this.cdr.detectChanges();
      },
      error: () => {
        this.orders = [];
        this.cdr.detectChanges();
      }
    });
  }

  getStatusClass(status: string) {
    switch (status) {
      case 'DELIVERED':
        return 'bg-success-subtle text-success border-success-subtle';
      case 'SHIPPED':
        return 'bg-info-subtle text-info border-info-subtle';
      case 'PROCESSING':
        return 'bg-primary-subtle text-primary border-primary-subtle';
      case 'PENDING':
        return 'bg-warning-subtle text-warning border-warning-subtle';
      case 'CANCELLED':
        return 'bg-danger-subtle text-danger border-danger-subtle';
      default:
        return 'bg-secondary-subtle text-secondary';
    }
  }

  getStatusLabel(status: string) {
    switch (status) {
      case 'DELIVERED':
        return 'Teslim Edildi';
      case 'SHIPPED':
        return 'Kargoda';
      case 'PROCESSING':
        return 'Hazirlaniyor';
      case 'PENDING':
        return 'Beklemede';
      case 'CANCELLED':
        return 'Iptal Edildi';
      default:
        return status;
    }
  }
}
