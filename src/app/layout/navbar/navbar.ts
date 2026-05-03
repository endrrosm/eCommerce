import { Component, OnInit } from '@angular/core';
import { CartService } from '../../core/services/cart';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SearchService } from '../../core/services/search';
import { AuthService } from '../../core/services/auth';
import { WishlistService } from './../../core/services/wishlist';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar implements OnInit {
  cartItems: number = 0;
  currentUser: any = null;
  wishlistCount: number = 0;

  constructor(
    private cartService: CartService,
    private searchService: SearchService,
    private authService: AuthService,
    private wishlistService: WishlistService,
  ) {}

  ngOnInit() {
    this.cartService.cartItems$.subscribe((items) => {
      this.cartItems = items.reduce((acc, item) => acc + item.quantity, 0);
    });

    this.authService.currentUser$.subscribe((user) => {
      this.currentUser = user;
    });

    this.wishlistService.wishlistItems$.subscribe((items) => {
      this.wishlistCount = items.length;
    });
  }

  onSearch(event: Event) {
    const inputValue = (event.target as HTMLInputElement).value;
    this.searchService.setSearchTerm(inputValue);
  }

  get isCorporateUser() {
    return this.authService.isCorporateUser(this.currentUser);
  }

  get isAdminUser() {
    return this.authService.isAdmin(this.currentUser);
  }

  get isShopperUser() {
    return !this.currentUser || (!this.isCorporateUser && !this.isAdminUser);
  }

  logout() {
    this.authService.logout();
  }
}
