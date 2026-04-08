import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'danger' | 'warning';
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private toastsSubject = new BehaviorSubject<ToastMessage[]>([]);
  toast$ = this.toastsSubject.asObservable();

  private counter = 0;

  constructor() { }

  showToast(message: string, type: 'success' | 'danger' | 'warning' = 'success') {
    const id = this.counter++;
    const newToast: ToastMessage = { id, message, type };

    let currentToasts = this.toastsSubject.value;
    currentToasts = [...currentToasts, newToast];

    if (currentToasts.length > 5) {
      currentToasts.shift();
    }

    this.toastsSubject.next(currentToasts);

    setTimeout(() => {
      this.removeToast(id);
    }, 3000);
  }

  removeToast(id: number) {
    const currentToasts = this.toastsSubject.value;
    const updatedToasts = currentToasts.filter(toast => toast.id !== id);
    this.toastsSubject.next(updatedToasts);
  }
}
