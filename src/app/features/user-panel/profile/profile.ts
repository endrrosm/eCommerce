import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.html',
  styleUrls: ['./profile.css']
})
export class ProfileComponent implements OnInit {
  userProfile: any = {
    fullName: '',
    email: '',
    phone: '+90 555 123 45 67',
    university: 'Computer Engineering (2nd Year)',
    associateDegree: 'Emergency and Disaster Management',
    studentNumber: '20230808007'
  };

  constructor(private authService: AuthService) { }

  ngOnInit(): void {
    // Veritabanından gelen kullanıcı bilgisini forma yerleştir
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.userProfile.fullName = `${user.first_name} ${user.last_name}`;
        this.userProfile.email = user.email;
      }
    });
  }

  onUpdateProfile() {
    alert('Profil bilgileri başarıyla güncellendi!');
    console.log('Güncellenen Veriler:', this.userProfile);
  }
}
