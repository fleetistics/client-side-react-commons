import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { CustomerDocumentationDto } from '@/client-side.Commons/dataLayer/open-api/models/CustomerDocumentationDto';
import type { CustomerPageDocDto } from '@/client-side.Commons/dataLayer/open-api/models/CustomerPageDocDto';
import type { UpsertCustomerPageDocDto } from '@/client-side.Commons/dataLayer/open-api/models/UpsertCustomerPageDocDto';

// api-server's CustomerDocumentationController (/api/customer-documentation/*): the authored guidance of the customer-visible portal screens (Support & Training > Documentation).
// Any signed-in user may read; only a caller whose company is the operator (SiteOwner) may save. Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.Overview, Steps, Tips: too long, or too many steps after empty ones are dropped);
//   403 SiteOwnerOnly; 404 PageNotFound (the page does not exist or has no customer documentation);
//   409 ConcurrencyConflict (PUT: the Version is missing or stale, or someone saved at the same time: reload and try again).
// 401 is handled by the shared API layer.
const base = APP_CONFIG.BASE_API_URL + 'customer-documentation';

const LIST_TAG = { type: 'CustomerDocumentation', id: 'LIST' } as const;

export type { CustomerDocumentationDto, CustomerPageDocDto, UpsertCustomerPageDocDto };

export type PutCustomerPageDocArg = { applicationPageId: number; body: UpsertCustomerPageDocDto };

export const customerDocumentationApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: CanEdit (true for the operator) and every customer-visible page with its guidance, by path. Pages without guidance have HasDoc false, no steps and no Version.
    getCustomerDocumentation: builder.query<CustomerDocumentationDto, void>({
      query: () => ({ url: `${base}/pages` }),
      providesTags: [LIST_TAG],
    }),
    // 200: the saved page with its new Version. Replacing existing guidance needs the Version last read. If a successful save's answer is lost and the shared API layer retries it,
    // the retry gets 409 ConcurrencyConflict (the Version has moved); the refreshed list then shows the saved data.
    putCustomerPageDoc: builder.mutation<CustomerPageDocDto, PutCustomerPageDocArg>({
      query: ({ applicationPageId, body }) => ({ url: `${base}/pages/${applicationPageId}`, method: 'PUT', body }),
      invalidatesTags: [LIST_TAG],
    }),
  }),
});

export const { useGetCustomerDocumentationQuery, usePutCustomerPageDocMutation } = customerDocumentationApi;
