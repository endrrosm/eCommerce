import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-success',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './success.html',
  styleUrls: ['./success.css']
})
export class SuccessComponent {
  orderNumber: string;

  constructor(private router: Router) {
    this.orderNumber =
      this.router.getCurrentNavigation()?.extras.state?.['orderNumber']
      ?? history.state?.orderNumber
      ?? Math.floor(100000 + Math.random() * 900000).toString();
  }
}
