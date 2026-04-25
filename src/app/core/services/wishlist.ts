import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { NotificationService } from './notification';

@Injectable({
  providedIn: 'root',
})
export class WishlistService {
  private wishlistItems = new BehaviorSubject<any[]>(this.getSavedWishlist());

  wishlistItems$ = this.wishlistItems.asObservable();

  constructor(private notificationService: NotificationService) {}

  private getSavedWishlist(): any[] {
    const wishlist = localStorage.getItem('wishlist');
    return wishlist ? JSON.parse(wishlist) : [];
  }

  private saveToStorage(items: any[]) {
    localStorage.setItem('wishlist', JSON.stringify(items));
    this.wishlistItems.next(items);
  }

  getItems(): any[] {
    return this.wishlistItems.value;
  }

  toggleWishlist(product: any) {
    const currentItems = this.getItems();
    const index = currentItems.findIndex((item) => item.id === product.id);
    let updatedItems;

    if (index === -1) {
      updatedItems = [...currentItems, product];
      this.notificationService.showToast(`${product.name} added to the wishlist!`, 'success');
    } else {
      updatedItems = currentItems.filter((item) => item.id !== product.id);
      this.notificationService.showToast(`${product.name} removed from wishlist`, 'warning');
    }

    this.saveToStorage(updatedItems);
  }

  isInWishlist(productId: number): boolean {
    return this.getItems().some((item) => item.id === productId);
  }
}
