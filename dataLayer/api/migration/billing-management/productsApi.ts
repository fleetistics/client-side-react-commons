import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { ProductCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/ProductCreateDto';
import type { ProductDto } from '@/client-side.Commons/dataLayer/open-api/models/ProductDto';
import type { ProductImportResultDto } from '@/client-side.Commons/dataLayer/open-api/models/ProductImportResultDto';
import type { ProductImportRowDto } from '@/client-side.Commons/dataLayer/open-api/models/ProductImportRowDto';
import type { ProductLookupsDto } from '@/client-side.Commons/dataLayer/open-api/models/ProductLookupsDto';
import type { ProductPutDto } from '@/client-side.Commons/dataLayer/open-api/models/ProductPutDto';
import type { ProductTierDto } from '@/client-side.Commons/dataLayer/open-api/models/ProductTierDto';

// api-server's ProductsController (/api/billing/products): the products and services a company sells, with price tiers. Any member of the company may call.
// There is no delete: a product is made inactive. Version is the exact row version (a string; send it back unchanged on update; missing = 400 errors.Version). Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.<Field>, tiers as errors["Tiers[i].<Field>"]), NoCompany (writes only; reads answer []), VendorNotFound (errors.VendorCompanyId);
//   404 ProductNotFound; 409 SkuTaken (errors.Sku), ProductChanged (someone saved first: the list reloads).
// 401 is handled by the shared API layer.
const base = APP_CONFIG.BASE_API_URL + 'billing/products';

const LIST_TAG = { type: 'Products', id: 'LIST' } as const;

export type { ProductImportResultDto, ProductImportRowDto, ProductDto, ProductCreateDto, ProductPutDto, ProductTierDto, ProductLookupsDto };

export const productsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: categories (with IsRecurring / IsPhysical), pricing units and service levels. Stable, never invalidated.
    getProductLookups: builder.query<ProductLookupsDto, void>({
      query: () => ({ url: `${base}/lookups` }),
    }),
    // 200: the company's products with their tiers, sorted by SKU. Search and filters are done in the page.
    getProducts: builder.query<ProductDto[], void>({
      query: () => ({ url: base }),
      providesTags: [LIST_TAG],
    }),
    // 201: the new product. A retry after a lost response answers 409 SkuTaken: the page reloads the list and shows it as already added.
    createProduct: builder.mutation<ProductDto, ProductCreateDto>({
      query: (body) => ({ url: base, method: 'POST', body }),
      invalidatesTags: () => [LIST_TAG],
    }),
    // 200: how many were added and why the other lines were not. [Idempotent]: one key per file, resent until the server has answered for it.
    // 409 SkuTaken: nothing was saved, try again.
    importProducts: builder.mutation<ProductImportResultDto, { rows: ProductImportRowDto[]; key: string }>({
      query: ({ rows, key }) => ({ url: `${base}/import`, method: 'POST', body: { Rows: rows }, headers: { 'Idempotency-Key': key }, timeout: 60 * 1000 }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: () => [LIST_TAG],
    }),
    // 200: the full product with its new LatestUpdate. Also invalidates on an error, so 404 and 409 ProductChanged reload the list.
    updateProduct: builder.mutation<ProductDto, { id: number; body: ProductPutDto }>({
      query: ({ id, body }) => ({ url: `${base}/${id}`, method: 'PUT', body }),
      invalidatesTags: () => [LIST_TAG],
    }),
  }),
});

export const { useGetProductLookupsQuery, useGetProductsQuery, useCreateProductMutation, useImportProductsMutation, useUpdateProductMutation } = productsApi;
