import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../../core/services/notification';
@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast.html',
  styleUrls: ['./toast.css'],
})
export class ToastComponent implements OnInit {
  message: string = '';
  isVisible: boolean = false;
  type: 'success' | 'danger' | 'warning' = 'success';

  private timeoutId: any;

  constructor(
    public notificationService: NotificationService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.notificationService.toast$.subscribe((data: any) => {
      if (data) {
        this.message = data.message;
        this.type = data.type;
        this.isVisible = true;
      } else {
        this.isVisible = false;
      }

      this.cdr.detectChanges();
    });
  }

  closeToast() {
    this.isVisible = false;
    this.cdr.detectChanges();
  }
}
