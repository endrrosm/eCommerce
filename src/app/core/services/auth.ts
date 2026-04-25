import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';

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

  constructor(private http: HttpClient) { }

  login(email: string, password: string): Observable<any> {
    const loginData = { email, password };

    return this.http.post<any>('http://localhost:8080/api/auth/login', loginData).pipe(
      tap(response => {
        this.currentUser.next(response);

        localStorage.setItem('user', JSON.stringify(response));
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
}
