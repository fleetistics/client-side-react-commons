import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { SalesActivityPageDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesActivityPageDto';
import type { SalesActivityReportDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesActivityReportDto';
import type { SalesActivityRowDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesActivityRowDto';
import type { SalesDashboardDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesDashboardDto';
import type { SalesFunnelReportDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesFunnelReportDto';
import type { SalesInvoicePageDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesInvoicePageDto';
import type { SalesInvoiceRowDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesInvoiceRowDto';
import type { SalesInvoiceSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesInvoiceSummaryDto';
import type { SalesLeaderDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesLeaderDto';
import type { SalesMonthDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesMonthDto';
import type { SalesPerformanceReportDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesPerformanceReportDto';
import type { SalesPipelineReportDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesPipelineReportDto';
import type { SalesReportActivityDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesReportActivityDto';
import type { SalesReportEntryDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesReportEntryDto';
import type { SalesReportGroupDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesReportGroupDto';

export type { SalesActivityPageDto, SalesActivityReportDto, SalesActivityRowDto, SalesDashboardDto, SalesFunnelReportDto, SalesInvoicePageDto, SalesInvoiceRowDto, SalesInvoiceSummaryDto, SalesLeaderDto, SalesMonthDto, SalesPerformanceReportDto, SalesPipelineReportDto, SalesReportActivityDto, SalesReportEntryDto, SalesReportGroupDto };

// api-server's SalesOverviewController (/api/sales/dashboard, /activities, /invoices) and SalesReportsController (/api/sales/reports/*). Reads only, over what the caller sees in Contacts.
// A Sales invoice is opened and paid through the Billing invoice endpoints (invoicesApi), whose mutations refresh the queries here by their Invoices LIST tag.
const base = APP_CONFIG.BASE_API_URL + 'sales';

const DOCS = { type: 'Sales', id: 'DOCS' } as const;
const INVOICES = { type: 'Invoices', id: 'LIST' } as const;
const PIPELINE = { type: 'Sales', id: 'PIPELINE' } as const;
const OPPS = { type: 'Sales', id: 'OPPS' } as const;
const ACTIVITIES = { type: 'Activities', id: 'ALL' } as const;
const CONTACTS = { type: 'Contacts', id: 'ALL' } as const;

export type SalesInvoiceListArgs = { Status?: string; Search?: string; Sort?: string; Descending: boolean; Page: number };
export type SalesActivityListArgs = { UserId?: number; Status?: string; Page: number };
export type SalesPipelineReportArgs = { stage: 'prospects' | 'leads'; Page: number };
export type SalesActivityReportArgs = { From?: string; To?: string; Page: number };

const clean = (args: Record<string, string | number | boolean | undefined>) =>
  Object.fromEntries(Object.entries(args).filter(([, v]) => v !== undefined && v !== '')) as Record<string, string | number | boolean>;

export const salesOverviewApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSalesDashboard: builder.query<SalesDashboardDto, void>({ query: () => ({ url: `${base}/dashboard` }), providesTags: [DOCS, INVOICES, PIPELINE, OPPS, CONTACTS] }),
    getSalesActivities: builder.query<SalesActivityPageDto, SalesActivityListArgs>({ query: (args) => ({ url: `${base}/activities`, params: clean(args) }), providesTags: [ACTIVITIES, PIPELINE, OPPS, CONTACTS] }),
    getSalesInvoices: builder.query<SalesInvoicePageDto, SalesInvoiceListArgs>({ query: (args) => ({ url: `${base}/invoices`, params: clean(args) }), providesTags: [DOCS, INVOICES, CONTACTS] }),
    getSalesPipelineReport: builder.query<SalesPipelineReportDto, SalesPipelineReportArgs>({
      query: ({ stage, Page }) => ({ url: `${base}/reports/${stage}`, params: { Page } }),
      providesTags: [PIPELINE, OPPS, CONTACTS],
    }),
    getSalesActivityReport: builder.query<SalesActivityReportDto, SalesActivityReportArgs>({ query: (args) => ({ url: `${base}/reports/activity`, params: clean(args) }), providesTags: [ACTIVITIES, PIPELINE, OPPS, CONTACTS] }),
    getSalesPerformanceReport: builder.query<SalesPerformanceReportDto, void>({ query: () => ({ url: `${base}/reports/sales` }), providesTags: [DOCS, INVOICES, OPPS, CONTACTS] }),
    getSalesFunnelReport: builder.query<SalesFunnelReportDto, void>({ query: () => ({ url: `${base}/reports/funnel` }), providesTags: [DOCS, PIPELINE, OPPS, CONTACTS] }),
    getSalesLeadersReport: builder.query<SalesLeaderDto[], void>({ query: () => ({ url: `${base}/reports/leaders` }), providesTags: [DOCS, OPPS, ACTIVITIES, CONTACTS] }),
  }),
});

export const {
  useGetSalesDashboardQuery, useGetSalesActivitiesQuery, useGetSalesInvoicesQuery, useGetSalesPipelineReportQuery, useGetSalesActivityReportQuery, useGetSalesPerformanceReportQuery,
  useGetSalesFunnelReportQuery, useGetSalesLeadersReportQuery,
} = salesOverviewApi;
