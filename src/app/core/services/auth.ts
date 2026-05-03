import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';
import { map, tap } from 'rxjs/operators';

interface BackendLoginResponse {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  role_type: string;
  membership_type?: string | null;
  token: string;
  expires_in_ms: number;
}

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  roleType: string;
  membershipType?: string | null;
  token: string;
  tokenExpiresAt: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiBaseUrl = 'http://localhost:8080/api';
  private readonly adminRoles = new Set(['ADMIN']);
  private readonly corporateRoles = new Set([
    'SELLER',
    'CORPORATE',
    'CORPORATE_USER',
    'BUSINESS',
    'B2B'
  ]);

  private getSavedUser() {
    const user = localStorage.getItem('user');
    if (!user) {
      return null;
    }

    const parsedUser = JSON.parse(user);
    if (!parsedUser?.id || !parsedUser?.email || !parsedUser?.roleType || !parsedUser?.token || !parsedUser?.tokenExpiresAt) {
      localStorage.removeItem('user');
      return null;
    }

    if (Date.now() >= parsedUser.tokenExpiresAt) {
      localStorage.removeItem('user');
      return null;
    }

    return parsedUser as AuthUser;
  }

  private currentUser = new BehaviorSubject<AuthUser | null>(this.getSavedUser());
  currentUser$ = this.currentUser.asObservable();

  constructor(private http: HttpClient) { }

  login(email: string, password: string) {
    return this.http.post<BackendLoginResponse>(`${this.apiBaseUrl}/auth/login`, { email, password }).pipe(
      map((response) => ({
        id: response.user_id,
        email: response.email,
        name: `${response.first_name} ${response.last_name}`.trim(),
        roleType: response.role_type,
        membershipType: response.membership_type ?? null,
        token: response.token,
        tokenExpiresAt: Date.now() + response.expires_in_ms
      })),
      tap((user) => {
        localStorage.setItem('user', JSON.stringify(user));
        this.currentUser.next(user);
      })
    );
  }

  logout() {
    localStorage.removeItem('user');
    this.currentUser.next(null);
  }

  get currentUserValue() {
    return this.currentUser.value;
  }

  isAdmin(user = this.currentUser.value) {
    const roleType = user?.roleType?.toUpperCase?.();
    return !!roleType && this.adminRoles.has(roleType);
  }

  isCorporateUser(user = this.currentUser.value) {
    const roleType = user?.roleType?.toUpperCase?.();
    return !!roleType && this.corporateRoles.has(roleType);
  }

  getToken() {
    const user = this.currentUser.value;
    if (!user?.token || Date.now() >= user.tokenExpiresAt) {
      this.logout();
      return null;
    }

    return user.token as string;
  }
}
