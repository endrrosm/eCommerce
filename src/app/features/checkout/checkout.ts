import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../../core/services/cart';
import { NotificationService } from '../../core/services/notification';
import { OrderService, OrderRequest } from '../../core/services/order-service';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './checkout.html',
  styleUrls: ['./checkout.css']
})
export class CheckoutComponent implements OnInit {

  checkoutForm!: FormGroup;
  totalPrice: number = 0;
  isSubmitting: boolean = false;

  constructor(
    private fb: FormBuilder,
    private cartService: CartService,
    private notificationService: NotificationService,
    private orderService: OrderService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.totalPrice = this.cartService.getTotalPrice();

    this.checkoutForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      city: ['', [Validators.required]],
      address: ['', [Validators.required, Validators.minLength(10)]],
      cardNumber: ['', [Validators.required, Validators.pattern('^[0-9]{16}$')]],
      cvv: ['', [Validators.required, Validators.pattern('^[0-9]{3}$')]]
    });
  }

  placeOrder() {
    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      this.notificationService.showToast('Please fill all fields correctly.', 'danger');
      return;
    }

    this.isSubmitting = true;
    const formValues = this.checkoutForm.value;
    const cartItems = this.cartService.getItems();

    const currentUserId = this.authService.currentUserValue?.user_id
                          || this.authService.currentUserValue?.id
                          || 30738;

    const orderRequest: OrderRequest = {
      userId: currentUserId,
      grandTotal: this.totalPrice,
      currency: 'USD',
      shippingFullName: formValues.fullName,
      shippingCity: formValues.city,
      shippingAddressLine1: formValues.address,

      items: cartItems.map(item => ({
        productId: item.id,
        productSku: item.sku || 'N/A',
        productName: item.name,
        productImageUrl: item.imageUrl,
        quantity: item.quantity,
        unitPrice: item.price,
        lineTotal: item.price * item.quantity
      }))
    };

    this.orderService.createOrder(orderRequest).subscribe({
      next: (response) => {
        this.cartService.clearCart();
        this.notificationService.showToast('Order placed successfully!', 'success');

        this.router.navigate(['/success'], { state: { orderNumber: response.orderNumber } });

        this.isSubmitting = false;
      },
      error: (err) => {
        console.error("Order Error:", err);
        this.notificationService.showToast('Failed to place order. Try again.', 'danger');
        this.isSubmitting = false;
      }
    });
  }
}
