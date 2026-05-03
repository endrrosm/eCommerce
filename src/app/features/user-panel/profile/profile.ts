import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile.html',
  styleUrls: ['./profile.css']
})
export class ProfileComponent implements OnInit {
  profile = {
    firstName: '',
    lastName: '',
    email: '',
    memberType: '',
  };

  constructor(
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.syncProfile();

    this.authService.currentUser$.subscribe(() => {
      this.syncProfile();
      this.cdr.detectChanges();
    });
  }

  private syncProfile() {
    const currentUser = this.authService.currentUserValue;
    const fullName = currentUser?.name?.trim() ?? '';
    const [firstName, ...rest] = fullName.split(' ').filter(Boolean);

    this.profile = {
      firstName: firstName ?? '-',
      lastName: rest.join(' ') || '-',
      email: currentUser?.email ?? '-',
      memberType: this.formatMemberType(currentUser?.membershipType, currentUser?.roleType),
    };
  }

  private formatMemberType(membershipType?: string | null, roleType?: string): string {
    if (membershipType) {
      return membershipType
        .toLowerCase()
        .split('_')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ') + ' Member';
    }

    if (!roleType) {
      return 'Standard Member';
    }

    switch (roleType.toUpperCase()) {
      case 'PREMIUM':
        return 'Premium Member';
      case 'VIP':
        return 'VIP Member';
      case 'INDIVIDUAL':
        return 'Individual Member';
      case 'SELLER':
        return 'Seller Account';
      default:
        return roleType
          .toLowerCase()
          .split('_')
          .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
          .join(' ');
    }
  }
}
