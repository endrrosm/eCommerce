import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { AuthService } from '../../core/services/auth';
import {
  CorporateCatalogCategory,
  CorporateCatalogProduct,
  CorporateCatalogProductPayload,
  CorporateCatalogService,
} from '../../core/services/corporate-catalog';
import {
  CorporateDashboardService,
  CorporateDashboardView,
} from '../../core/services/corporate-dashboard';
import { NotificationService } from '../../core/services/notification';

@Component({
  selector: 'app-corporate-panel',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './corporate-panel.html',
  styleUrl: './corporate-panel.css'
})
export class CorporatePanelComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  readonly dateRanges = ['30 Days', '6 Months', '1 Year', '10 Years'];
  activeRange = '30 Days';
  isLoading = true;
  isCatalogLoading = false;
  isSavingCatalog = false;
  errorMessage = '';
  storeId: number | null = null;
  currency = 'USD';
  isCatalogManagerOpen = false;
  editingProductId: number | null = null;
  private latestRequestId = 0;

  kpis: CorporateDashboardView['kpis'] = [];
  catalogItems: CorporateDashboardView['catalogItems'] = [];
  catalogProducts: CorporateCatalogProduct[] = [];
  categories: CorporateCatalogCategory[] = [];
  inventoryAlerts: CorporateDashboardView['inventoryAlerts'] = [];
  fulfillmentStages: CorporateDashboardView['fulfillmentStages'] = [];
  analytics: CorporateDashboardView['analytics'] = [];
  customerSegments: CorporateDashboardView['customerSegments'] = [];
  revenueBreakdown: CorporateDashboardView['revenueBreakdown'] = [];
  reviews: CorporateDashboardView['reviews'] = [];

  catalogForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    sku: ['', [Validators.required, Validators.minLength(2)]],
    categoryId: [null as number | null, [Validators.required]],
    brand: [''],
    shortDescription: ['', [Validators.maxLength(255)]],
    imageUrl: [''],
    price: [0, [Validators.required, Validators.min(0)]],
    stockQuantity: [0, [Validators.required, Validators.min(0)]],
    lowStockThreshold: [5, [Validators.required, Validators.min(0)]],
    currency: ['USD', [Validators.required, Validators.minLength(3), Validators.maxLength(3)]],
    isActive: [true, [Validators.required]],
  });

  constructor(
    private cdr: ChangeDetectorRef,
    private authService: AuthService,
    private corporateDashboardService: CorporateDashboardService,
    private corporateCatalogService: CorporateCatalogService,
    private notificationService: NotificationService,
  ) {}

  ngOnInit() {
    void this.initializePanel();
  }

  setDateRange(range: string) {
    if (range === this.activeRange && !this.errorMessage && !this.isLoading) {
      return;
    }

    this.activeRange = range;
    void this.loadDashboard();
  }

  toggleCatalogManager() {
    this.isCatalogManagerOpen = !this.isCatalogManagerOpen;
    if (!this.isCatalogManagerOpen) {
      this.startCreateProduct();
    }
  }

  openCreateProduct() {
    this.isCatalogManagerOpen = true;
    this.startCreateProduct();
  }

  startCreateProduct() {
    this.editingProductId = null;
    this.catalogForm.reset({
      name: '',
      sku: '',
      categoryId: this.categories[0]?.id ?? null,
      brand: '',
      shortDescription: '',
      imageUrl: '',
      price: 0,
      stockQuantity: 0,
      lowStockThreshold: 5,
      currency: this.currency || 'USD',
      isActive: true,
    });
  }

  editProduct(product: CorporateCatalogProduct) {
    this.isCatalogManagerOpen = true;
    this.editingProductId = product.id;
    this.catalogForm.reset({
      name: product.name,
      sku: product.sku,
      categoryId: product.categoryId,
      brand: product.brand ?? '',
      shortDescription: product.shortDescription ?? '',
      imageUrl: product.imageUrl ?? '',
      price: product.price,
      stockQuantity: product.stockQuantity,
      lowStockThreshold: product.lowStockThreshold,
      currency: product.currency,
      isActive: product.isActive,
    });
  }

  async submitCatalogForm() {
    if (this.catalogForm.invalid) {
      this.catalogForm.markAllAsTouched();
      this.notificationService.showToast('Please complete the product form correctly.', 'danger');
      return;
    }

    this.isSavingCatalog = true;

    try {
      const payload = this.buildCatalogPayload();
      if (this.editingProductId) {
        await this.corporateCatalogService.updateProduct(this.editingProductId, payload);
        this.notificationService.showToast('Product updated successfully.', 'success');
      } else {
        await this.corporateCatalogService.createProduct(payload);
        this.notificationService.showToast('Product created successfully.', 'success');
      }

      await this.refreshCatalogAndDashboard();
      this.startCreateProduct();
    } catch {
      this.notificationService.showToast('Catalog action could not be completed.', 'danger');
    } finally {
      this.isSavingCatalog = false;
      this.cdr.detectChanges();
    }
  }

  async deleteProduct(product: CorporateCatalogProduct) {
    const confirmed = window.confirm(`Delete "${product.name}" from the catalog?`);
    if (!confirmed) {
      return;
    }

    try {
      await this.corporateCatalogService.deleteProduct(product.id);
      this.notificationService.showToast('Product deleted.', 'success');

      if (this.editingProductId === product.id) {
        this.startCreateProduct();
      }

      await this.refreshCatalogAndDashboard();
    } catch {
      this.notificationService.showToast('Product could not be deleted.', 'danger');
    }
  }

  isEditingProduct(productId: number) {
    return this.editingProductId === productId;
  }

  private async initializePanel() {
    await this.loadDashboard();
    void this.loadCategories();
    void this.loadCatalog();

    if (!this.editingProductId) {
      this.startCreateProduct();
    }
  }

  private async loadDashboard() {
    const currentUser = this.authService.currentUserValue;
    if (!currentUser?.id) {
      this.errorMessage = 'Corporate dashboard requires a logged-in corporate account.';
      this.isLoading = false;
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.resetDashboardState();
    const requestId = ++this.latestRequestId;

    try {
      const dashboard = await this.corporateDashboardService.getDashboard(
        currentUser.id,
        this.toApiRange(this.activeRange),
      );

      if (requestId !== this.latestRequestId) {
        return;
      }

      if (!dashboard.storeId) {
        this.errorMessage = 'No corporate store is linked to this account yet.';
        return;
      }

      const normalizedKpis = dashboard.kpis.map((kpi) => ({
        ...kpi,
        tone: this.normalizeTone(kpi.tone),
      }));
      const normalizedReviews = dashboard.reviews.map((review) => ({
        ...review,
        tone: this.normalizeTone(review.tone),
      }));

      this.storeId = dashboard.storeId;
      this.currency = dashboard.currency;
      this.kpis = normalizedKpis;
      this.catalogItems = [...dashboard.catalogItems];
      this.inventoryAlerts = [...dashboard.inventoryAlerts];
      this.fulfillmentStages = [...dashboard.fulfillmentStages];
      this.analytics = [...dashboard.analytics];
      this.customerSegments = [...dashboard.customerSegments];
      this.revenueBreakdown = [...dashboard.revenueBreakdown];
      this.reviews = normalizedReviews;
    } catch {
      if (requestId !== this.latestRequestId) {
        return;
      }

      this.resetDashboardState();
      this.errorMessage = 'Corporate dashboard data could not be loaded.';
    } finally {
      if (requestId === this.latestRequestId) {
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    }
  }

  private async loadCatalog() {
    this.isCatalogLoading = true;
    try {
      this.catalogProducts = await this.corporateCatalogService.getCatalog();
    } catch {
      this.catalogProducts = [];
      this.notificationService.showToast('Catalog data could not be loaded.', 'danger');
    } finally {
      this.isCatalogLoading = false;
      this.cdr.detectChanges();
    }
  }

  private async loadCategories() {
    try {
      this.categories = await this.corporateCatalogService.getCategories();
    } catch {
      this.categories = [];
      this.notificationService.showToast('Categories could not be loaded.', 'danger');
    }
  }

  private buildCatalogPayload(): CorporateCatalogProductPayload {
    const rawValue = this.catalogForm.getRawValue();
    return {
      categoryId: Number(rawValue.categoryId),
      sku: String(rawValue.sku ?? '').trim(),
      name: String(rawValue.name ?? '').trim(),
      shortDescription: String(rawValue.shortDescription ?? '').trim(),
      brand: String(rawValue.brand ?? '').trim(),
      price: Number(rawValue.price),
      stockQuantity: Number(rawValue.stockQuantity),
      lowStockThreshold: Number(rawValue.lowStockThreshold),
      currency: String(rawValue.currency ?? 'USD').trim().toUpperCase(),
      isActive: !!rawValue.isActive,
      imageUrl: String(rawValue.imageUrl ?? '').trim(),
    };
  }

  private async refreshCatalogAndDashboard() {
    await this.loadDashboard();
    void this.loadCatalog();
  }

  private toApiRange(range: string) {
    return range.toUpperCase().replace(/\s+/g, '_');
  }

  private normalizeTone(tone: string) {
    if (tone === 'danger') {
      return 'warning';
    }

    if (tone === 'secondary') {
      return 'info';
    }

    return tone;
  }

  private resetDashboardState() {
    this.storeId = null;
    this.currency = 'USD';
    this.kpis = [];
    this.catalogItems = [];
    this.inventoryAlerts = [];
    this.fulfillmentStages = [];
    this.analytics = [];
    this.customerSegments = [];
    this.revenueBreakdown = [];
    this.reviews = [];
  }
}
