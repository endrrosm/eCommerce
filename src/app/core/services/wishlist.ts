import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { NotificationService } from './notification';

@Injectable({
  providedIn: 'root',
})
export class WishlistService {
  private getSavedWishlist() {
    const wishlist = localStorage.getItem('wishlist');
    return wishlist ? JSON.parse(wishlist) : [];
  }

  private wishlistItems = new BehaviorSubject<any[]>(this.getSavedWishlist());
  wishlistItems$ = this.wishlistItems.asObservable();

  constructor(private notificationService: NotificationService) {}

  private saveToStorage(items: any[]) {
    localStorage.setItem('wishlist', JSON.stringify(items));
    this.wishlistItems.next(items);
  }

  toggleWishlist(product: any) {
    const currentItems = this.wishlistItems.value;
    const index = currentItems.findIndex((item) => item.id === product.id);
    let updatedItems;

    if (index === -1) {
      updatedItems = [...currentItems, product];
      this.notificationService.showToast(`${product.name} added to the wishlist!`, 'success');
    } else {
      updatedItems = currentItems.filter((item) => item.id !== product.id);
      this.notificationService.showToast(`${product.name} removed from favorites`, 'danger');
    }

    this.saveToStorage(updatedItems);
  }

  isInWishlist(productId: number): boolean {
    return this.wishlistItems.value.some((item) => item.id === productId);
  }
}
