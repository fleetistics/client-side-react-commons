import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { OrderLookupItemDto } from '@/client-side.Commons/dataLayer/open-api/models/OrderLookupItemDto';
import type { QuickOrderContactDto } from '@/client-side.Commons/dataLayer/open-api/models/QuickOrderContactDto';
import type { QuickOrderContextDto } from '@/client-side.Commons/dataLayer/open-api/models/QuickOrderContextDto';
import type { QuickOrderCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/QuickOrderCreateDto';
import type { QuickOrderProductDto } from '@/client-side.Commons/dataLayer/open-api/models/QuickOrderProductDto';
import type { QuickOrderResultDto } from '@/client-side.Commons/dataLayer/open-api/models/QuickOrderResultDto';
import type { QuickOrderSellerDto } from '@/client-side.Commons/dataLayer/open-api/models/QuickOrderSellerDto';
import type { QuickOrderTierDto } from '@/client-side.Commons/dataLayer/open-api/models/QuickOrderTierDto';

// api-server's QuickOrderController (/api/billing/quick-order): a buyer company asks one of its sellers for a product. The caller is a member of the BUYER company, so the token's company is
// never the seller. Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.ProductId, Quantity, Location, ContactName, ContactEmail, ContactPhone, Notes), IdempotencyKeyMissing / IdempotencyKeyInvalid (submit), InvalidProduct (errors.ProductId);
//   403 NotAnAccount (the company is in no seller's book, or the seller is not one of its books); 409 QuickOrderLimit (20 open requests with that seller).
// 401 is handled by the shared API layer.
const base = APP_CONFIG.BASE_API_URL + 'billing/quick-order';

const QUICK_TAG = { type: 'Orders', id: 'QUICK' } as const;

export type { QuickOrderContextDto, QuickOrderSellerDto, QuickOrderContactDto, QuickOrderProductDto, QuickOrderTierDto, QuickOrderCreateDto, QuickOrderResultDto, OrderLookupItemDto };

export const quickOrderApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: the seller (the oldest book, or `sellerCompanyId`), the caller's contact data, and the seller's active products with RETAIL prices and retail tiers only. 403 NotAnAccount.
    // Not kept after the page closes: it is one seller's catalog and must not be shown to the next user of the browser.
    getQuickOrder: builder.query<QuickOrderContextDto, number | undefined>({
      query: (sellerCompanyId) => ({ url: base, params: sellerCompanyId ? { sellerCompanyId } : undefined }),
      providesTags: [QUICK_TAG],
      keepUnusedDataFor: 0,
    }),
    // 201: the quote number and the seller's name. The endpoint is [Idempotent]: `key` goes in the Idempotency-Key header (one GUID per page visit, renewed after a final answer), so the
    // shared retry of 5xx and network errors cannot make a second request. Also invalidates on an error (InvalidProduct: the context is stale).
    submitQuickOrder: builder.mutation<QuickOrderResultDto, QuickOrderCreateDto & { key: string }>({
      query: ({ key, ...body }) => ({ url: base, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      invalidatesTags: () => [QUICK_TAG],
    }),
  }),
});

export const { useGetQuickOrderQuery, useSubmitQuickOrderMutation } = quickOrderApi;
