import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import {
  AdminCategoryOption,
  AdminManagementService,
  AdminProduct,
  AdminProductPayload,
  AdminStore,
  AdminStorePayload,
} from '../../core/services/admin-management';
import { AuthService } from '../../core/services/auth';
import {
  CorporateDashboardService,
  CorporateDashboardView,
} from '../../core/services/corporate-dashboard';
import {
  CorporateOrder,
  CorporateOrdersService,
  CorporateOrderStatus,
} from '../../core/services/corporate-orders';
import { NotificationService } from '../../core/services/notification';

@Component({
  selector: 'app-corporate-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './corporate-panel.html',
  styleUrl: './corporate-panel.css'
})
export class CorporatePanelComponent implements OnInit {
  readonly dateRanges = ['30 Days', '6 Months', '1 Year', '10 Years'];
  readonly orderStatuses: CorporateOrderStatus[] = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

  readonly dashboardMode: 'admin' | 'corporate';

  activeRange = '30 Days';
  isLoading = true;
  isOrdersLoading = false;
  errorMessage = '';
  storeId: number | null = null;
  currency = 'USD';
  showDeliveredOrders = false;
  private latestRequestId = 0;

  kpis: CorporateDashboardView['kpis'] = [];
  inventoryAlerts: CorporateDashboardView['inventoryAlerts'] = [];
  fulfillmentStages: CorporateDashboardView['fulfillmentStages'] = [];
  analytics: CorporateDashboardView['analytics'] = [];
  customerSegments: CorporateDashboardView['customerSegments'] = [];
  revenueBreakdown: CorporateDashboardView['revenueBreakdown'] = [];
  reviews: CorporateDashboardView['reviews'] = [];
  orders: CorporateOrder[] = [];
  pendingStatuses: Record<number, CorporateOrderStatus> = {};
  savingOrderIds = new Set<number>();

  isAdminDataLoading = false;
  isProductsLoading = false;
  isStoresLoading = false;
  isSavingProduct = false;
  isSavingStore = false;
  adminErrorMessage = '';
  editingProductId: number | null = null;
  editingStoreId: number | null = null;
  productPage = 1;
  readonly productPageSize = 10;
  products: AdminProduct[] = [];
  stores: AdminStore[] = [];
  categories: AdminCategoryOption[] = [];

  productForm: AdminProductPayload = this.createEmptyProductForm();
  storeForm: AdminStorePayload = this.createEmptyStoreForm();

  constructor(
    private cdr: ChangeDetectorRef,
    private route: ActivatedRoute,
    private authService: AuthService,
    private corporateDashboardService: CorporateDashboardService,
    private corporateOrdersService: CorporateOrdersService,
    private adminManagementService: AdminManagementService,
    private notificationService: NotificationService,
  ) {
    this.dashboardMode = this.route.snapshot.data['dashboardMode'] === 'admin' ? 'admin' : 'corporate';
  }

  ngOnInit() {
    void this.initializePanel();
  }

  get isAdminDashboard() {
    return this.dashboardMode === 'admin';
  }

  get visibleOrders() {
    return this.orders.filter((order) => this.showDeliveredOrders || order.status !== 'DELIVERED');
  }

  get isProductFormReady() {
    return !!this.productForm.storeId && !!this.productForm.categoryId && this.productForm.name.trim() && this.productForm.sku.trim();
  }

  get isStoreFormReady() {
    return !!this.storeForm.ownerId && !!this.storeForm.name.trim();
  }

  get totalProductPages() {
    return Math.max(1, Math.ceil(this.products.length / this.productPageSize));
  }

  get visibleAdminProducts() {
    const start = (this.productPage - 1) * this.productPageSize;
    return this.products.slice(start, start + this.productPageSize);
  }

  get productRangeStart() {
    return this.products.length ? (this.productPage - 1) * this.productPageSize + 1 : 0;
  }

  get productRangeEnd() {
    return Math.min(this.productPage * this.productPageSize, this.products.length);
  }

  setDateRange(range: string) {
    if (range === this.activeRange && !this.errorMessage && !this.isLoading) {
      return;
    }

    this.activeRange = range;
    void this.loadDashboard();
  }

  async updateOrderStatus(order: CorporateOrder) {
    const currentUser = this.authService.currentUserValue;
    const nextStatus = this.pendingStatuses[order.id] ?? order.status;

    if (!currentUser?.id) {
      this.notificationService.showToast('Please log in again to manage orders.', 'danger');
      return;
    }

    if (nextStatus === order.status) {
      this.notificationService.showToast('Order status is already up to date.', 'warning');
      return;
    }

    this.savingOrderIds.add(order.id);
    this.cdr.detectChanges();

    try {
      const updatedOrder = await this.corporateOrdersService.updateOrderStatus(currentUser.id, order.id, nextStatus);
      this.orders = this.orders.map((item) => (item.id === order.id ? updatedOrder : item));
      this.pendingStatuses[order.id] = updatedOrder.status;
      this.notificationService.showToast(
        updatedOrder.status === 'CANCELLED'
          ? `Order ${updatedOrder.orderNumber} cancelled. Stock returned and refund marked for the customer.`
          : `Order ${updatedOrder.orderNumber} updated to ${this.getStatusLabel(updatedOrder.status)}.`,
        'success',
      );
      void this.loadDashboard();
    } catch {
      this.notificationService.showToast('Order status could not be updated.', 'danger');
    } finally {
      this.savingOrderIds.delete(order.id);
      this.cdr.detectChanges();
    }
  }

  async refreshAdminData() {
    await this.loadAdminData();
  }

  editProduct(product: AdminProduct) {
    this.editingProductId = product.id;
    this.productForm = {
      storeId: product.storeId,
      categoryId: product.categoryId,
      sku: product.sku,
      name: product.name,
      shortDescription: product.shortDescription ?? '',
      brand: product.brand ?? '',
      price: product.price,
      stockQuantity: product.stockQuantity,
      lowStockThreshold: product.lowStockThreshold,
      currency: product.currency,
      isActive: product.isActive,
      imageUrl: product.imageUrl ?? '',
    };
  }

  startCreateProduct() {
    this.editingProductId = null;
    this.productForm = this.createEmptyProductForm();
    this.ensureAdminDefaults();
  }

  async submitProduct() {
    if (!this.isProductFormReady) {
      this.notificationService.showToast('Please complete the product form.', 'warning');
      return;
    }

    this.isSavingProduct = true;
    try {
      const payload: AdminProductPayload = {
        ...this.productForm,
        name: this.productForm.name.trim(),
        sku: this.productForm.sku.trim(),
        shortDescription: this.productForm.shortDescription.trim(),
        brand: this.productForm.brand.trim(),
        currency: this.productForm.currency.trim().toUpperCase(),
        imageUrl: this.productForm.imageUrl.trim(),
      };

      if (this.editingProductId) {
        await this.adminManagementService.updateProduct(this.editingProductId, payload);
        this.notificationService.showToast('Product updated.', 'success');
      } else {
        await this.adminManagementService.createProduct(payload);
        this.notificationService.showToast('Product created.', 'success');
      }

      await this.loadAdminProducts();
      await this.loadAdminStores();
      this.startCreateProduct();
    } catch {
      this.notificationService.showToast('Product action failed.', 'danger');
    } finally {
      this.isSavingProduct = false;
      this.cdr.detectChanges();
    }
  }

  async deleteProduct(product: AdminProduct) {
    const confirmed = window.confirm(`Delete "${product.name}"?`);
    if (!confirmed) {
      return;
    }

    try {
      await this.adminManagementService.deleteProduct(product.id);
      this.notificationService.showToast('Product deleted.', 'success');
      await this.loadAdminProducts();
      await this.loadAdminStores();

      if (this.editingProductId === product.id) {
        this.startCreateProduct();
      }
    } catch {
      this.notificationService.showToast('Product could not be deleted.', 'danger');
    }
  }

  editStore(store: AdminStore) {
    this.editingStoreId = store.id;
    this.storeForm = {
      ownerId: store.ownerId,
      name: store.name,
    };
  }

  startCreateStore() {
    this.editingStoreId = null;
    this.storeForm = this.createEmptyStoreForm();
  }

  goToProductPage(page: number) {
    this.productPage = Math.min(Math.max(1, page), this.totalProductPages);
  }

  goToPreviousProductPage() {
    this.goToProductPage(this.productPage - 1);
  }

  goToNextProductPage() {
    this.goToProductPage(this.productPage + 1);
  }

  async submitStore() {
    if (!this.isStoreFormReady) {
      this.notificationService.showToast('Please complete the store form.', 'warning');
      return;
    }

    this.isSavingStore = true;
    try {
      const payload: AdminStorePayload = {
        ownerId: this.storeForm.ownerId,
        name: this.storeForm.name.trim(),
      };

      if (this.editingStoreId) {
        await this.adminManagementService.updateStore(this.editingStoreId, payload);
        this.notificationService.showToast('Store updated.', 'success');
      } else {
        await this.adminManagementService.createStore(payload);
        this.notificationService.showToast('Store created.', 'success');
      }

      await this.loadAdminStores();
      await this.loadAdminProducts();
      this.startCreateStore();
      this.ensureAdminDefaults();
    } catch {
      this.notificationService.showToast('Store action failed.', 'danger');
    } finally {
      this.isSavingStore = false;
      this.cdr.detectChanges();
    }
  }

  async deleteStore(store: AdminStore) {
    const confirmed = window.confirm(
      `Delete "${store.name}" store? This will also remove products linked to this store.`,
    );
    if (!confirmed) {
      return;
    }

    try {
      await this.adminManagementService.deleteStore(store.id);
      this.notificationService.showToast('Store deleted.', 'success');
      await this.loadAdminStores();
      await this.loadAdminProducts();

      if (this.editingStoreId === store.id) {
        this.startCreateStore();
      }

      if (this.productForm.storeId === store.id) {
        this.startCreateProduct();
      }
    } catch {
      this.notificationService.showToast('Store could not be deleted.', 'danger');
    }
  }

  getStatusLabel(status: CorporateOrderStatus | string) {
    switch (status) {
      case 'PENDING':
        return 'New';
      case 'PROCESSING':
        return 'Preparing';
      case 'SHIPPED':
        return 'Shipped';
      case 'DELIVERED':
        return 'Delivered';
      case 'CANCELLED':
        return 'Cancelled';
      default:
        return status;
    }
  }

  getStatusClass(status: CorporateOrderStatus | string) {
    switch (status) {
      case 'PENDING':
        return 'status-pending';
      case 'PROCESSING':
        return 'status-processing';
      case 'SHIPPED':
        return 'status-shipped';
      case 'DELIVERED':
        return 'status-delivered';
      case 'CANCELLED':
        return 'status-cancelled';
      default:
        return '';
    }
  }

  isSavingOrder(orderId: number) {
    return this.savingOrderIds.has(orderId);
  }

  trackByOrderId(_: number, order: CorporateOrder) {
    return order.id;
  }

  trackByProductId(_: number, product: AdminProduct) {
    return product.id;
  }

  trackByStoreId(_: number, store: AdminStore) {
    return store.id;
  }

  private async initializePanel() {
    if (this.isAdminDashboard) {
      await this.loadAdminData();
      return;
    }

    await Promise.all([this.loadDashboard(), this.loadOrders()]);
  }

  private async loadAdminData() {
    this.isAdminDataLoading = true;
    this.adminErrorMessage = '';

    try {
      await Promise.all([
        this.loadAdminProducts(),
        this.loadAdminStores(),
        this.loadAdminCategories(),
      ]);
      this.ensureAdminDefaults();
    } catch {
      this.adminErrorMessage = 'Admin data could not be loaded.';
    } finally {
      this.isAdminDataLoading = false;
      this.cdr.detectChanges();
    }
  }

  private async loadAdminProducts() {
    this.isProductsLoading = true;
    try {
      this.products = await this.adminManagementService.getProducts();
      this.productPage = Math.min(this.productPage, this.totalProductPages);
    } finally {
      this.isProductsLoading = false;
      this.cdr.detectChanges();
    }
  }

  private async loadAdminStores() {
    this.isStoresLoading = true;
    try {
      this.stores = await this.adminManagementService.getStores();
    } finally {
      this.isStoresLoading = false;
      this.cdr.detectChanges();
    }
  }

  private async loadAdminCategories() {
    this.categories = await this.adminManagementService.getCategories();
  }

  private ensureAdminDefaults() {
    if (!this.productForm.storeId && this.stores.length) {
      this.productForm.storeId = this.stores[0].id;
    }

    if (!this.productForm.categoryId && this.categories.length) {
      this.productForm.categoryId = this.categories[0].id;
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

      this.storeId = dashboard.storeId;
      this.currency = dashboard.currency;
      this.kpis = dashboard.kpis.map((kpi) => ({
        ...kpi,
        tone: this.normalizeTone(kpi.tone),
      }));
      this.inventoryAlerts = [...dashboard.inventoryAlerts];
      this.fulfillmentStages = [...dashboard.fulfillmentStages];
      this.analytics = [...dashboard.analytics];
      this.customerSegments = [...dashboard.customerSegments];
      this.revenueBreakdown = [...dashboard.revenueBreakdown];
      this.reviews = dashboard.reviews.map((review) => ({
        ...review,
        tone: this.normalizeTone(review.tone),
      }));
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

  private async loadOrders() {
    const currentUser = this.authService.currentUserValue;
    if (!currentUser?.id) {
      return;
    }

    this.isOrdersLoading = true;
    try {
      this.orders = await this.corporateOrdersService.getRecentOrders(currentUser.id);
      this.pendingStatuses = this.orders.reduce<Record<number, CorporateOrderStatus>>((acc, order) => {
        acc[order.id] = order.status;
        return acc;
      }, {});
    } catch {
      this.orders = [];
      this.notificationService.showToast('Recent orders could not be loaded.', 'danger');
    } finally {
      this.isOrdersLoading = false;
      this.cdr.detectChanges();
    }
  }

  private createEmptyProductForm(): AdminProductPayload {
    return {
      storeId: null,
      categoryId: null,
      sku: '',
      name: '',
      shortDescription: '',
      brand: '',
      price: 0,
      stockQuantity: 0,
      lowStockThreshold: 5,
      currency: 'USD',
      isActive: true,
      imageUrl: '',
    };
  }

  private createEmptyStoreForm(): AdminStorePayload {
    return {
      ownerId: null,
      name: '',
    };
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
    this.inventoryAlerts = [];
    this.fulfillmentStages = [];
    this.analytics = [];
    this.customerSegments = [];
    this.revenueBreakdown = [];
    this.reviews = [];
  }
}
