import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { AuthService } from './auth';
import { NotificationService } from './notification';

@Injectable({
  providedIn: 'root',
})
export class WishlistService {
  private readonly guestStorageKey = 'wishlist_guest';
  private currentStorageKey = this.guestStorageKey;

  private getSavedWishlist(storageKey = this.currentStorageKey) {
    const wishlist = localStorage.getItem(storageKey);
    return wishlist ? JSON.parse(wishlist) : [];
  }

  private wishlistItems = new BehaviorSubject<any[]>(this.getSavedWishlist());
  wishlistItems$ = this.wishlistItems.asObservable();

  constructor(
    private notificationService: NotificationService,
    private authService: AuthService,
  ) {
    this.authService.currentUser$.subscribe((user) => {
      this.currentStorageKey = user?.id ? `wishlist_user_${user.id}` : this.guestStorageKey;
      this.wishlistItems.next(this.getSavedWishlist(this.currentStorageKey));
    });
  }

  private saveToStorage(items: any[]) {
    localStorage.setItem(this.currentStorageKey, JSON.stringify(items));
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
