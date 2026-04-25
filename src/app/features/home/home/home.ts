import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ViewportScroller } from '@angular/common';
import { ProductCard } from '../../../shared/components/product-card/product-card';
import { ProductService } from '../../../core/services/product';
import { SearchService } from './../../../core/services/search';
import { HomeStateService } from '../../../core/services/home-state';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, ProductCard],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class HomeComponent implements OnInit, OnDestroy {
  products: any[] = [];
  filteredProducts: any[] = [];
  categories: any[] = [];

  currentPage: number = 0;
  pageSize: number = 40;
  totalPages: number = 0;
  selectedCategoryId: any = 'All';
  selectedSort: string = 'default';
  isLoading: boolean = false;
  currentSearchTerm: string = '';

  // YENİ: Sıralama Seçenekleri
  sortOptions = [
    { value: 'default', label: 'Default Sorting' },
    { value: 'name,asc', label: 'Alphabetical: A to Z' },
    { value: 'name,desc', label: 'Alphabetical: Z to A' },
    { value: 'price,asc', label: 'Price: Low to High' },
    { value: 'price,desc', label: 'Price: High to Low' },
    { value: 'averageRating,desc', label: 'Highest Rated' }
  ];

  constructor(
    private searchService: SearchService,
    private productService: ProductService,
    private homeState: HomeStateService,
    private cdr: ChangeDetectorRef,
    private viewportScroller: ViewportScroller
  ) {}

  ngOnInit() {
    this.loadCategories();

    this.searchService.searchTerm$.pipe(
      debounceTime(250),
      distinctUntilChanged()
    ).subscribe(term => {
      if (this.currentSearchTerm !== term) {
        this.currentSearchTerm = term;
        this.currentPage = 0;
        this.loadProducts();
      }
    });

    if (this.homeState.products.length > 0) {
      this.products = this.homeState.products;
      this.currentPage = this.homeState.currentPage;
      this.totalPages = this.homeState.totalPages;
      this.selectedCategoryId = this.homeState.selectedCategoryId;
      // YENİ: State'den sıralama verisini al (Servisine eklemeyi unutma)
      this.selectedSort = (this.homeState as any).selectedSort || 'default';

      this.applyFilters();

      setTimeout(() => {
        this.viewportScroller.scrollToPosition([0, this.homeState.scrollPosition]);
      }, 150);

    } else {
      this.loadProducts();
    }
  }

  ngOnDestroy() {
    this.homeState.products = this.products;
    this.homeState.currentPage = this.currentPage;
    this.homeState.totalPages = this.totalPages;
    this.homeState.selectedCategoryId = this.selectedCategoryId;
    this.homeState.scrollPosition = window.scrollY;
    (this.homeState as any).selectedSort = this.selectedSort;
  }

  loadCategories() {
    this.productService.getCategories().subscribe({
      next: (data) => {
        this.categories = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Kategori yükleme hatası:', err)
    });
  }

  loadProducts() {
    this.isLoading = true;

    this.productService.getProducts(
      this.currentPage,
      this.pageSize,
      this.selectedCategoryId,
      this.currentSearchTerm,
      this.selectedSort
    ).subscribe({
      next: (response) => {
        this.products = response.content;
        this.totalPages = response.totalPages;
        this.applyFilters();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('API Error:', error);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  applyFilters() {
    this.filteredProducts = this.products;
  }

  selectCategory(categoryId: any) {
    if (this.selectedCategoryId === categoryId && this.products.length > 0) return;

    this.selectedCategoryId = categoryId;
    this.currentPage = 0;
    this.products = [];
    this.isLoading = false;

    this.cdr.detectChanges();
    this.loadProducts();
  }

  // YENİ: Sıralama seçildiğinde çalışacak fonksiyon
  selectSort(sortValue: string) {
    if (this.selectedSort === sortValue) return;

    this.selectedSort = sortValue;
    this.currentPage = 0; // Sıralama değişince 1. sayfaya dön
    this.products = [];
    this.isLoading = false;

    this.cdr.detectChanges();
    this.loadProducts();
  }

  goToPage(page: number | string) {
    if (typeof page === 'number' && page - 1 !== this.currentPage) {
      this.currentPage = page - 1;
      this.loadProducts();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages - 1) {
      this.currentPage++;
      this.loadProducts();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  prevPage() {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.loadProducts();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  getSelectedCategoryName(): string {
    if (this.selectedCategoryId === 'All') return 'All Categories';
    const cat = this.categories.find(c => c.id === this.selectedCategoryId);
    return cat ? cat.name : 'Categories';
  }

  // YENİ: Butonda yazacak aktif sıralama ismini bulur
  getSelectedSortName(): string {
    const sort = this.sortOptions.find(s => s.value === this.selectedSort);
    return sort ? sort.label : 'Sort By';
  }

  getPageNumbers(): (number | string)[] {
    const total = this.totalPages;
    const current = this.currentPage + 1;
    const pages: (number | string)[] = [];
    if (total <= 7) {
      for (let i = 1; i <= total; i++) pages.push(i);
      return pages;
    }
    if (current <= 4) return [1, 2, 3, 4, 5, '...', total];
    if (current >= total - 3) return [1, '...', total - 4, total - 3, total - 2, total - 1, total];
    return [1, '...', current - 1, current, current + 1, '...', total];
  }
}
