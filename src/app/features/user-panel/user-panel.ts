import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Router } from '@angular/router';

import { AuthService, AuthUser } from '../../core/services/auth';

@Component({
  selector: 'app-user-panel',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './user-panel.html',
  styleUrls: ['./user-panel.css']
})
export class UserPanelComponent {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  get currentUser(): AuthUser | null {
    return this.authService.currentUserValue;
  }

  get displayName(): string {
    return this.currentUser?.name?.trim() || 'User';
  }

  get membershipLabel(): string {
    const membershipType = this.currentUser?.membershipType?.trim();
    if (membershipType) {
      return this.toTitleCase(membershipType) + ' Member';
    }

    const roleType = this.currentUser?.roleType?.trim();
    if (!roleType) {
      return 'Standard Member';
    }

    switch (roleType.toUpperCase()) {
      case 'INDIVIDUAL':
        return 'Standard Member';
      case 'PREMIUM':
        return 'Premium Member';
      case 'VIP':
        return 'VIP Member';
      default:
        return this.toTitleCase(roleType.replace(/_/g, ' '));
    }
  }

  logout(): void {
    this.authService.logout();
    void this.router.navigate(['/login']);
  }

  private toTitleCase(value: string): string {
    return value
      .toLowerCase()
      .split(' ')
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  }
}
