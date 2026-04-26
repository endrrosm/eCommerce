import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { NotificationService } from './notification';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private getSavedCart() {
    const cart = localStorage.getItem('cart');
    return cart ? JSON.parse(cart) : [];
  }

  private cartItems = new BehaviorSubject<any[]>(this.getSavedCart());
  cartItems$ = this.cartItems.asObservable();

  constructor(private notificationService: NotificationService) {}

  private saveToStorage(items: any[]) {
    localStorage.setItem('cart', JSON.stringify(items));
    this.cartItems.next(items);
  }

  addToCart(product: any) {
    const currentItems = this.cartItems.value;
    const existingItem = currentItems.find((item) => item.id === product.id);

    if (existingItem) {
      existingItem.quantity += 1;
      this.saveToStorage([...currentItems]);
    } else {
      this.saveToStorage([...currentItems, { ...product, quantity: 1 }]);
    }

    this.notificationService.showToast(`${product.name} added to the cart!`);
  }

  removeFromCart(productId: number) {
    const currentItems = this.cartItems.value;
    const itemToRemove = currentItems.find((i) => i.id === productId);

    const updatedItems = currentItems.filter((item) => item.id !== productId);
    this.saveToStorage(updatedItems);

    if (itemToRemove) {
      this.notificationService.showToast(`${itemToRemove.name} removed from the cart!`, 'danger');
    }
  }

  decreaseQuantity(productId: number) {
    const currentItems = this.cartItems.value;
    const existingItem = currentItems.find((item) => item.id === productId);

    if (existingItem) {
      if (existingItem.quantity > 1) {
        existingItem.quantity -= 1;
        this.saveToStorage([...currentItems]);

        this.notificationService.showToast(
          `Quantity decreased for ${existingItem.name}`,
          'warning',
        );
      } else {
        this.removeFromCart(productId);
      }
    }
  }

  getTotalPrice(): number {
    return this.cartItems.value.reduce((total, item) => total + item.price * item.quantity, 0);
  }

  getItems(): any[] {
    return [...this.cartItems.value];
  }

  clearCart() {
    localStorage.removeItem('cart');
    this.cartItems.next([]);
  }

  getTotalCount(): number {
    return this.cartItems.value.reduce((total, item) => total + item.quantity, 0);
  }
}
