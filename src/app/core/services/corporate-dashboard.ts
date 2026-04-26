import { Injectable } from '@angular/core';

import { AuthService } from './auth';

interface ApiCorporateDashboardResponse {
  storeId: number;
  currency: string;
  kpis: ApiKpiMetric[];
  catalogItems: ApiCatalogItem[];
  inventoryAlerts: ApiInventoryAlert[];
  fulfillmentStages: ApiFulfillmentStage[];
  analytics: ApiAnalyticsItem[];
  customerSegments: ApiCustomerSegment[];
  revenueBreakdown: ApiRevenueItem[];
  reviews: ApiReviewItem[];
}

interface ApiKpiMetric {
  label: string;
  value: number;
  formattedValue: string;
  change: string;
  tone: string;
  icon: string;
}

interface ApiCatalogItem {
  name: string;
  sku: string;
  category: string;
  stock: number;
  formattedPrice: string;
  status: string;
}

interface ApiInventoryAlert {
  warehouse: string;
  item: string;
  remaining: number;
  reorder: string;
}

interface ApiFulfillmentStage {
  label: string;
  count: number;
  detail: string;
}

interface ApiAnalyticsItem {
  label: string;
  value: number;
  amount: string;
}

interface ApiCustomerSegment {
  name: string;
  share: number;
  insight: string;
}

interface ApiRevenueItem {
  stream: string;
  amount: string;
  delta: string;
}

interface ApiReviewItem {
  customer: string;
  rating: number;
  comment: string;
  action: string;
  tone: string;
}

export interface CorporateDashboardView {
  storeId: number;
  currency: string;
  kpis: ApiKpiMetric[];
  catalogItems: ApiCatalogItem[];
  inventoryAlerts: ApiInventoryAlert[];
  fulfillmentStages: ApiFulfillmentStage[];
  analytics: ApiAnalyticsItem[];
  customerSegments: ApiCustomerSegment[];
  revenueBreakdown: ApiRevenueItem[];
  reviews: ApiReviewItem[];
}

@Injectable({
  providedIn: 'root',
})
export class CorporateDashboardService {
  private readonly apiBaseUrl = 'http://localhost:8080/api';

  constructor(private authService: AuthService) {}

  async getDashboard(userId: number, range: string): Promise<CorporateDashboardView> {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 15000);
    const token = this.authService.getToken();

    try {
      const params = new URLSearchParams({
        userId: String(userId),
        range,
      });

      const response = await fetch(`${this.apiBaseUrl}/corporate/dashboard?${params.toString()}`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Dashboard request failed with status ${response.status}`);
      }

      const payload = (await response.json()) as ApiCorporateDashboardResponse;

      return {
        storeId: payload.storeId,
        currency: payload.currency,
        kpis: payload.kpis ?? [],
        catalogItems: payload.catalogItems ?? [],
        inventoryAlerts: payload.inventoryAlerts ?? [],
        fulfillmentStages: payload.fulfillmentStages ?? [],
        analytics: payload.analytics ?? [],
        customerSegments: payload.customerSegments ?? [],
        revenueBreakdown: payload.revenueBreakdown ?? [],
        reviews: payload.reviews ?? [],
      };
    } finally {
      window.clearTimeout(timeoutId);
    }
  }
}
