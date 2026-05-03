import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth';
import { NotificationService } from '../../core/services/notification';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit() {
    if (this.loginForm.valid) {
      const email = this.loginForm.value.email;
      const password = this.loginForm.value.password;

      this.authService.login(email, password).subscribe({
        next: (user) => {
          this.notificationService.showToast('Successfully logged in!', 'success');
          this.router.navigate([
            this.authService.isAdmin(user)
              ? '/admin'
              : this.authService.isCorporateUser(user)
                ? '/corporate'
                : '/'
          ]);
        },
        error: () => {
          this.notificationService.showToast('Invalid email or password.', 'danger');
        }
      });
    } else {
      this.loginForm.markAllAsTouched();
      this.notificationService.showToast('Please check your login details.', 'danger');
    }
  }
}
