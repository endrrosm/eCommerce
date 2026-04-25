import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';

@Component({
  selector: 'app-success',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './success.html',
  styleUrls: ['./success.css']
})
export class SuccessComponent implements OnInit {
  orderNumber: string = '';

  constructor(private router: Router) {
    const navigation = this.router.getCurrentNavigation();

    this.orderNumber = navigation?.extras?.state?.['orderNumber'] || 'N/A';
  }

  ngOnInit() {
    if (this.orderNumber === 'N/A') {
      console.warn('Order ID not found in router state!');
    }
  }
}
