import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductCard } from '../../shared/components/product-card/product-card';
import { SearchService } from '../../core/services/search';
import {
  ProductListResponse,
  ProductCategoryOption,
  ProductService,
  StoreProduct,
} from '../../core/services/products';

@Component({
  selector: 'app-products-page',
  standalone: true,
  imports: [CommonModule, ProductCard],
  templateUrl: './products-page.html',
  styleUrls: ['./products-page.css']
})
export class ProductsPageComponent implements OnInit {
  filteredProducts: StoreProduct[] = [];
  categories: ProductCategoryOption[] = [];
  rootCategories: ProductCategoryOption[] = [];
  childCategories: ProductCategoryOption[] = [];
  activeCategoryPath: ProductCategoryOption[] = [];
  selectedCategoryId: number | null = null;
  currentSearchTerm = '';
  isLoading = false;
  readonly pageSize = 20;
  currentPage = 0;
  totalPages = 0;
  totalElements = 0;

  constructor(
    private cdr: ChangeDetectorRef,
    private searchService: SearchService,
    private productService: ProductService,
  ) {}

  ngOnInit() {
    this.productService.getCategoryOptions().subscribe((categories) => {
      this.categories = categories;
      this.rootCategories = categories.filter((category) => category.parentId === null);
      this.syncVisibleChildren();
      this.cdr.detectChanges();
    });

    this.searchService.searchTerm$.subscribe((term) => {
      this.currentSearchTerm = term || '';
      this.currentPage = 0;
      this.loadProducts();
    });
  }

  selectCategory(categoryId: number | null) {
    this.selectedCategoryId = categoryId;
    this.activeCategoryPath = this.buildCategoryPath(categoryId);
    this.syncVisibleChildren();
    this.currentPage = 0;
    this.loadProducts();
  }

  clearCategorySelection() {
    this.selectedCategoryId = null;
    this.activeCategoryPath = [];
    this.childCategories = [];
    this.currentPage = 0;
    this.loadProducts();
  }

  get hasCategorySelection(): boolean {
    return this.selectedCategoryId != null;
  }

  get selectedCategoryName(): string {
    return this.activeCategoryPath[this.activeCategoryPath.length - 1]?.name ?? 'All';
  }

  goToPage(page: number) {
    if (page < 0 || page >= this.totalPages || page === this.currentPage) {
      return;
    }

    this.currentPage = page;
    this.loadProducts();
  }

  get pageNumbers(): number[] {
    if (this.totalPages <= 0) {
      return [];
    }

    const maxVisiblePages = 5;
    const start = Math.max(0, this.currentPage - Math.floor(maxVisiblePages / 2));
    const end = Math.min(this.totalPages, start + maxVisiblePages);
    const adjustedStart = Math.max(0, end - maxVisiblePages);

    return Array.from({ length: end - adjustedStart }, (_, index) => adjustedStart + index);
  }

  private loadProducts() {
    this.isLoading = true;
    this.productService
      .getProducts({
        categoryId: this.selectedCategoryId,
        searchTerm: this.currentSearchTerm,
        page: this.currentPage,
        size: this.pageSize,
      })
      .subscribe({
        next: (response: ProductListResponse) => {
          this.filteredProducts = response.products;
          this.currentPage = response.page;
          this.totalPages = response.totalPages;
          this.totalElements = response.totalElements;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.filteredProducts = [];
          this.totalPages = 0;
          this.totalElements = 0;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  private syncVisibleChildren() {
    const currentCategoryId = this.selectedCategoryId;
    if (currentCategoryId == null) {
      this.childCategories = [];
      return;
    }

    this.childCategories = this.categories.filter((category) => category.parentId === currentCategoryId);
  }

  private buildCategoryPath(categoryId: number | null): ProductCategoryOption[] {
    if (categoryId == null) {
      return [];
    }

    const byId = new Map(this.categories.map((category) => [category.id, category]));
    const path: ProductCategoryOption[] = [];
    let current = byId.get(categoryId);

    while (current) {
      path.unshift(current);
      current = current.parentId != null ? byId.get(current.parentId) : undefined;
    }

    return path;
  }
}
