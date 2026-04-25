import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface Address {
  id: number;
  title: string;
  fullName: string;
  phone: string;
  fullAddress: string;
  city: string;
  isDefault: boolean;
}

@Component({
  selector: 'app-addresses',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './addresses.html',
  styleUrls: ['./addresses.css']
})
export class AddressesComponent {
  addresses: Address[] = [
    {
      id: 1,
      title: 'Ev Adresi',
      fullName: 'Enderhan',
      phone: '+90 555 123 45 67',
      fullAddress: 'Atatürk Mah. Cumhuriyet Cad. No:12 Daire:4',
      city: 'Bursa',
      isDefault: true
    },
    {
      id: 2,
      title: 'Okul',
      fullName: 'Enderhan',
      phone: '+90 555 123 45 67',
      fullAddress: 'Üniversite Kampüsü, Bilgisayar Mühendisliği Fakültesi',
      city: 'Antalya',
      isDefault: false
    }
  ];

  deleteAddress(id: number) {
    if(confirm('Bu adresi silmek istediğinize emin misiniz?')) {
      this.addresses = this.addresses.filter(addr => addr.id !== id);
    }
  }

  editAddress(id: number) {
    alert(`Düzenleme formu açılacak. Adres ID: ${id}`);
  }

  // YENİ: Seçilen adresi ana teslimat adresi yapar
  makeDefault(id: number) {
    this.addresses = this.addresses.map(addr => ({
      ...addr,
      isDefault: addr.id === id // Tıklananı true, diğerlerini false yapar
    }));
  }
}
