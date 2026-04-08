import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private getSavedUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  private currentUser = new BehaviorSubject<any>(this.getSavedUser());
  currentUser$ = this.currentUser.asObservable();

  constructor() { }

  login(email: string) {
    const user = {
      id: 1,
      email: email,
      name: email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1)
    };

    localStorage.setItem('user', JSON.stringify(user));
    this.currentUser.next(user);
  }

  logout() {
    localStorage.removeItem('user');
    this.currentUser.next(null);
  }

  get currentUserValue() {
    return this.currentUser.value;
  }
}
