import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { SalesTaxLogDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesTaxLogDto';
import type { SalesTaxReportDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesTaxReportDto';
import type { SalesTaxReportRowDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesTaxReportRowDto';
import type { SalesTaxSaveDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesTaxSaveDto';
import type { SalesTaxSettingsDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesTaxSettingsDto';

// api-server's SalesTaxController (/api/billing/sales-tax). Any member of the seller company may call; every route is scoped to the caller's company.
// Errors: 400 ValidationFailed (errors.<Field>), NoCompany; 409 SalesTaxChanged (somebody else saved), SalesTaxNothingChanged.
const base = APP_CONFIG.BASE_API_URL + 'billing/sales-tax';

const SETTINGS_TAG = { type: 'Invoices', id: 'SALES-TAX' } as const;
const REPORT_TAG = { type: 'Invoices', id: 'SALES-TAX-REPORT' } as const;

export type { SalesTaxLogDto, SalesTaxReportDto, SalesTaxReportRowDto, SalesTaxSaveDto, SalesTaxSettingsDto };

export type SalesTaxReportArg = { period: string; year: number; search?: string; page?: number; all?: boolean };

const reportParams = ({ period, year, search, page, all }: SalesTaxReportArg) => {
  const params: Record<string, string | number | boolean> = { period, year };
  const text = search?.trim();
  if (text) params.search = text;
  if (page) params.page = page;
  if (all) params.all = true;
  return params;
};

export const salesTaxApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: every state with its switch and rate, the local rates, the statement to agree to and the Version of the settings.
    getSalesTaxSettings: builder.query<SalesTaxSettingsDto, void>({
      query: () => ({ url: `${base}/settings` }),
      providesTags: [SETTINGS_TAG],
    }),
    // 200: saved. The invoice settings and previews change with it, so everything of Invoices is read again. Not repeated by itself: a repeat would answer SalesTaxChanged.
    saveSalesTaxSettings: builder.mutation<SalesTaxSettingsDto, SalesTaxSaveDto>({
      query: (body) => ({ url: `${base}/settings`, method: 'PUT', body }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: ['Invoices'],
    }),
    // 200: who saved the settings, newest first; the latest 25 unless `all`.
    getSalesTaxLog: builder.query<SalesTaxLogDto, boolean>({
      query: (all) => ({ url: `${base}/log`, params: all ? { all: true } : undefined }),
      providesTags: [SETTINGS_TAG],
    }),
    // 200: issued and closed invoices with sales tax in the period, one page (every row with `all`), and the sums over all of them.
    getSalesTaxReport: builder.query<SalesTaxReportDto, SalesTaxReportArg>({
      query: (arg) => ({ url: `${base}/report`, params: reportParams(arg) }),
      // Also the tag of the invoice list, so an issue or void is shown.
      providesTags: [REPORT_TAG, { type: 'Invoices', id: 'LIST' }],
    }),
    // 200: everything the report finds, as a CSV file (text/csv). Read as text.
    exportSalesTaxReport: builder.query<{ text: string; fileName: string }, SalesTaxReportArg>({
      query: (arg) => ({
        url: `${base}/report/export`,
        params: reportParams(arg),
        responseHandler: async (response: Response) => {
          const body = await response.text();
          const match = /filename="?([^";]+)"?/i.exec(response.headers.get('Content-Disposition') ?? '');
          return { text: body, fileName: match?.[1] ?? 'sales-tax.csv' };
        },
      }),
      transformResponse: (value: unknown) => value as { text: string; fileName: string },
    }),
  }),
});

export const {
  useGetSalesTaxSettingsQuery, useSaveSalesTaxSettingsMutation, useGetSalesTaxLogQuery, useGetSalesTaxReportQuery, useLazyGetSalesTaxReportQuery, useLazyExportSalesTaxReportQuery,
} = salesTaxApi;
