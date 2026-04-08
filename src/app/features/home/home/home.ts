import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductCard } from '../../../shared/components/product-card/product-card';
import { SearchService } from '../../../core/services/search';
import { MOCK_PRODUCTS } from '../../../core/data/mock-products';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, ProductCard],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class HomeComponent implements OnInit {
  products = MOCK_PRODUCTS;
  filteredProducts: any[] = [];

  categories: string[] = ['All'];
  selectedCategory: string = 'All';

  currentSearchTerm: string = '';

  constructor(private searchService: SearchService) {}

  ngOnInit() {
    const uniqueCategories = [...new Set(this.products.map(p => p.category))];
    this.categories = ['All', ...uniqueCategories];

    this.filteredProducts = this.products;

    this.searchService.searchTerm$.subscribe(term => {
      this.currentSearchTerm = term || '';
      this.applyFilters();
    });
  }

  selectCategory(category: string) {
    this.selectedCategory = category;
    this.applyFilters();
  }

  private applyFilters() {
    let result = this.products;

    if (this.selectedCategory !== 'All') {
      result = result.filter(p => p.category === this.selectedCategory);
    }

    if (this.currentSearchTerm.trim() !== '') {
      result = result.filter(p =>
        p.name.toLowerCase().includes(this.currentSearchTerm.toLowerCase())
      );
    }

    this.filteredProducts = result;
  }
}
