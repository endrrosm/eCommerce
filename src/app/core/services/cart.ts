import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { NotificationService } from './notification';

export interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  stockQuantity?: number | null;
  sku?: string;
  imageUrl?: string;
}

export interface CartProductInput {
  id: number;
  name: string;
  price: number;
  stockQuantity?: number | null;
  sku?: string;
  imageUrl?: string;
}

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private readonly apiBaseUrl = 'http://localhost:8080/api';

  private getSavedCart() {
    const cart = localStorage.getItem('cart');
    return cart ? (JSON.parse(cart) as CartItem[]) : [];
  }

  private cartItems = new BehaviorSubject<CartItem[]>(this.getSavedCart());
  cartItems$ = this.cartItems.asObservable();

  constructor(
    private notificationService: NotificationService,
    private http: HttpClient,
  ) {
    this.refreshCartStock();
  }

  private saveToStorage(items: CartItem[]) {
    localStorage.setItem('cart', JSON.stringify(items));
    this.cartItems.next(items);
  }

  addToCart(product: CartProductInput | CartItem) {
    const currentItems = this.cartItems.value;
    const existingItem = currentItems.find((item) => item.id === product.id);
    const stockQuantity = this.resolveStockQuantity(product, existingItem);
    const nextQuantity = (existingItem?.quantity ?? 0) + 1;

    if (stockQuantity <= 0) {
      this.notificationService.showToast(`${product.name} is out of stock.`, 'warning');
      return;
    }

    if (nextQuantity > stockQuantity) {
      this.notificationService.showToast(
        `${product.name} icin en fazla ${stockQuantity} adet ekleyebilirsiniz.`,
        'warning',
      );
      return;
    }

    if (existingItem) {
      existingItem.quantity = nextQuantity;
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

  getItems(): CartItem[] {
    return [...this.cartItems.value];
  }

  clearCart() {
    localStorage.removeItem('cart');
    this.cartItems.next([]);
  }

  getTotalCount(): number {
    return this.cartItems.value.reduce((total, item) => total + item.quantity, 0);
  }

  canIncreaseQuantity(item: CartItem): boolean {
    return item.quantity < this.resolveStockQuantity(item);
  }

  private refreshCartStock() {
    const currentItems = this.cartItems.value;
    if (currentItems.length === 0) {
      return;
    }

    const requests = currentItems.map((item) =>
      this.http
        .get<CartProductInput>(`${this.apiBaseUrl}/products/${item.id}`)
        .pipe(catchError(() => of(null))),
    );

    forkJoin(requests).subscribe((products) => {
      const updatedItems = currentItems.map((item, index) => {
        const latestProduct = products[index];
        if (!latestProduct) {
          return item;
        }

        const latestStock = typeof latestProduct.stockQuantity === 'number'
          ? Math.max(0, latestProduct.stockQuantity)
          : item.stockQuantity;

        return {
          ...item,
          name: latestProduct.name ?? item.name,
          price: latestProduct.price ?? item.price,
          imageUrl: latestProduct.imageUrl ?? item.imageUrl,
          sku: latestProduct.sku ?? item.sku,
          stockQuantity: latestStock,
          quantity: Math.min(item.quantity, latestStock ?? item.quantity),
        };
      });

      this.saveToStorage(updatedItems);
    });
  }

  private resolveStockQuantity(item: CartProductInput | CartItem, fallbackItem?: CartItem): number {
    const candidateStock = typeof item.stockQuantity === 'number' && !Number.isNaN(item.stockQuantity)
      ? item.stockQuantity
      : fallbackItem?.stockQuantity;

    if (typeof candidateStock !== 'number' || Number.isNaN(candidateStock)) {
      return 0;
    }

    return Math.max(0, candidateStock);
  }
}
