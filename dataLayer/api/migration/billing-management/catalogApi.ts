import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { CatalogActiveDto } from '@/client-side.Commons/dataLayer/open-api/models/CatalogActiveDto';
import type { CatalogDto } from '@/client-side.Commons/dataLayer/open-api/models/CatalogDto';
import type { CatalogItemDto } from '@/client-side.Commons/dataLayer/open-api/models/CatalogItemDto';
import type { CatalogItemWriteDto } from '@/client-side.Commons/dataLayer/open-api/models/CatalogItemWriteDto';
import type { CatalogPriceChangeDto } from '@/client-side.Commons/dataLayer/open-api/models/CatalogPriceChangeDto';
import type { CatalogPriceHistoryDto } from '@/client-side.Commons/dataLayer/open-api/models/CatalogPriceHistoryDto';
import type { CatalogSectionDto } from '@/client-side.Commons/dataLayer/open-api/models/CatalogSectionDto';
import type { CatalogSectionsSaveDto } from '@/client-side.Commons/dataLayer/open-api/models/CatalogSectionsSaveDto';
import type { CatalogVolumePriceDto } from '@/client-side.Commons/dataLayer/open-api/models/CatalogVolumePriceDto';

// api-server's CatalogController (/api/billing/catalog): the company's products with sections, cost and delivery details. Errors are ProblemDetails (code in brackets):
// 400 ValidationFailed (errors.<Field>), NoCompany; 404 ProductNotFound; 409 ProductChanged, SkuTaken, SectionsChanged, SectionInUse.
const base = APP_CONFIG.BASE_API_URL + 'billing/catalog';

// The catalog is the Products list with more on it, so both share the tag and refresh each other.
const LIST_TAG = { type: 'Products', id: 'LIST' } as const;

export type { CatalogDto, CatalogItemDto, CatalogItemWriteDto, CatalogPriceChangeDto, CatalogPriceHistoryDto, CatalogSectionDto, CatalogSectionsSaveDto, CatalogVolumePriceDto };

export const catalogApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCatalog: builder.query<CatalogDto, void>({
      query: () => ({ url: base }),
      providesTags: [LIST_TAG],
    }),
    getCatalogPriceHistory: builder.query<CatalogPriceHistoryDto, number>({
      query: (id) => ({ url: `${base}/items/${id}/history` }),
      providesTags: [LIST_TAG],
    }),
    // [Idempotent]: the same key is sent again while the answer is unknown.
    createCatalogItem: builder.mutation<CatalogItemDto, { body: CatalogItemWriteDto; key: string }>({
      query: ({ body, key }) => ({ url: `${base}/items`, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      invalidatesTags: () => [LIST_TAG],
    }),
    // The writes below also invalidate on an error, so 404 and 409 reload the list.
    updateCatalogItem: builder.mutation<CatalogItemDto, { id: number; body: CatalogItemWriteDto }>({
      query: ({ id, body }) => ({ url: `${base}/items/${id}`, method: 'PUT', body }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: () => [LIST_TAG],
    }),
    setCatalogItemActive: builder.mutation<CatalogItemDto, { id: number; body: CatalogActiveDto }>({
      query: ({ id, body }) => ({ url: `${base}/items/${id}/active`, method: 'PUT', body }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: () => [LIST_TAG],
    }),
    saveCatalogSections: builder.mutation<CatalogSectionDto[], CatalogSectionsSaveDto>({
      query: (body) => ({ url: `${base}/sections`, method: 'PUT', body }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: () => [LIST_TAG],
    }),
  }),
});

export const {
  useGetCatalogQuery, useGetCatalogPriceHistoryQuery, useCreateCatalogItemMutation, useUpdateCatalogItemMutation, useSetCatalogItemActiveMutation, useSaveCatalogSectionsMutation,
} = catalogApi;
