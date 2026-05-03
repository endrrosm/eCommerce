import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { AfterViewInit, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '../../core/services/auth';
import { CartService } from '../../core/services/cart';
import { NotificationService } from '../../core/services/notification';

interface StripeConfigResponse {
  publishableKey: string;
}

interface PaymentIntentResponse {
  clientSecret: string;
  paymentIntentId: string;
}

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './checkout.html',
  styleUrls: ['./checkout.css']
})
export class CheckoutComponent implements OnInit, AfterViewInit {
  private readonly apiBaseUrl = 'http://localhost:8080/api';

  checkoutForm!: FormGroup;
  totalPrice = 0;
  isSubmitting = false;
  paymentError = '';
  stripeReady = false;

  private stripe: any;
  private cardElement: any;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private authService: AuthService,
    private cartService: CartService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  ngOnInit() {
    const currentUser = this.authService.currentUserValue;
    this.totalPrice = this.cartService.getTotalPrice();

    this.checkoutForm = this.fb.group({
      fullName: [currentUser?.name ?? '', [Validators.required, Validators.minLength(3)]],
      email: [currentUser?.email ?? '', [Validators.required, Validators.email]],
      address: ['', [Validators.required, Validators.minLength(10)]],
      city: ['', [Validators.required, Validators.minLength(2)]],
    });
  }

  async ngAfterViewInit() {
    await this.initializeStripe();
  }

  async placeOrder() {
    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      this.notificationService.showToast('Please fill all fields correctly.', 'danger');
      return;
    }

    const cartItems = this.cartService.getItems();
    if (cartItems.length === 0) {
      this.notificationService.showToast('Your cart is empty.', 'warning');
      return;
    }

    if (!this.stripe || !this.cardElement) {
      this.notificationService.showToast('Payment form is still loading. Please try again.', 'warning');
      return;
    }

    const currentUser = this.authService.currentUserValue;
    if (!currentUser?.id) {
      this.notificationService.showToast('Please log in again before checkout.', 'danger');
      return;
    }

    this.isSubmitting = true;
    this.paymentError = '';

    try {
      const paymentIntent = await firstValueFrom(
        this.http.post<PaymentIntentResponse>(`${this.apiBaseUrl}/payments/create-intent`, {
          amount: Math.round(this.totalPrice * 100),
          currency: 'usd',
          customerEmail: this.checkoutForm.value.email,
          customerName: this.checkoutForm.value.fullName,
        })
      );

      const paymentResult = await this.stripe.confirmCardPayment(paymentIntent.clientSecret, {
        payment_method: {
          card: this.cardElement,
          billing_details: {
            name: this.checkoutForm.value.fullName,
            email: this.checkoutForm.value.email,
            address: {
              line1: this.checkoutForm.value.address,
              city: this.checkoutForm.value.city,
            },
          },
        },
      });

      if (paymentResult.error) {
        this.paymentError = paymentResult.error.message || 'Payment could not be completed.';
        this.notificationService.showToast(this.paymentError, 'danger');
        return;
      }

      const order = await firstValueFrom(
        this.http.post<any>(`${this.apiBaseUrl}/orders`, {
          userId: currentUser.id,
          grandTotal: this.totalPrice,
          currency: 'USD',
          customerEmail: this.checkoutForm.value.email,
          shippingFullName: this.checkoutForm.value.fullName,
          shippingAddressLine1: this.checkoutForm.value.address,
          shippingCity: this.checkoutForm.value.city,
          paymentMethod: 'STRIPE',
          paymentStatus: 'PAID',
          notes: `Stripe PaymentIntent: ${paymentIntent.paymentIntentId}`,
          items: cartItems.map((item) => ({
            productId: item.id,
            productSku: item.sku ?? `SKU-${item.id}`,
            productName: item.name,
            productImageUrl: item.imageUrl,
            quantity: item.quantity,
            unitPrice: item.price,
            lineTotal: item.price * item.quantity,
          })),
        })
      );

      this.cartService.clearCart();
      this.notificationService.showToast('Payment completed successfully!', 'success');
      this.router.navigate(['/success'], { state: { orderNumber: order.orderNumber } });
    } catch (error) {
      this.paymentError = error instanceof HttpErrorResponse
        ? error.error?.message || error.message || 'Checkout could not be completed right now.'
        : 'Checkout could not be completed right now.';
      this.notificationService.showToast(this.paymentError, 'danger');
    } finally {
      this.isSubmitting = false;
    }
  }

  private async initializeStripe() {
    try {
      const config = await firstValueFrom(
        this.http.get<StripeConfigResponse>(`${this.apiBaseUrl}/payments/config`)
      );

      if (!window.Stripe) {
        this.paymentError = 'Stripe could not be loaded.';
        return;
      }

      this.stripe = window.Stripe(config.publishableKey);
      const elements = this.stripe.elements();
      this.cardElement = elements.create('card', {
        style: {
          base: {
            fontSize: '16px',
            color: '#212529',
            '::placeholder': {
              color: '#6c757d',
            },
          },
        },
      });

      this.cardElement.mount('#card-element');
      this.stripeReady = true;
    } catch (error) {
      this.paymentError = 'Stripe configuration could not be loaded.';
      this.notificationService.showToast(this.paymentError, 'danger');
    }
  }
}
