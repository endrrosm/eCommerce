import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-success',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './success.html',
  styleUrls: ['./success.css']
})
export class SuccessComponent {
  orderNumber: string = Math.floor(100000 + Math.random() * 900000).toString();
}
