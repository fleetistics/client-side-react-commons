import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { PortalAdminPageDocDto } from '@/client-side.Commons/dataLayer/open-api/models/PortalAdminPageDocDto';
import type { UpsertPortalAdminPageDocDto } from '@/client-side.Commons/dataLayer/open-api/models/UpsertPortalAdminPageDocDto';

// api-server's PortalAdminDocumentationController (/api/portal-admin-documentation/*): the authored guidance of the Portal Admin screens. Only a caller whose company is
// the operator (SiteOwner) may call, reads and writes alike. Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.Overview, Capabilities, Steps: too long, or too many items after empty ones are dropped);
//   403 SiteOwnerOnly; 404 PageNotFound (the page does not exist or is not a Portal Admin screen);
//   409 ConcurrencyConflict (PUT: the Version is missing or stale, or someone saved at the same time: reload and try again).
// 401 is handled by the shared API layer.
const base = APP_CONFIG.BASE_API_URL + 'portal-admin-documentation';

const LIST_TAG = { type: 'PortalAdminDocumentation', id: 'LIST' } as const;

export type { PortalAdminPageDocDto, UpsertPortalAdminPageDocDto };

export type UpsertPortalAdminPageDocArg = { applicationPageId: number; body: UpsertPortalAdminPageDocDto };

export const portalAdminDocumentationApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: every Portal Admin page with its guidance, by path. Pages without guidance have HasDoc false, empty lists and no Version.
    getPortalAdminPageDocs: builder.query<PortalAdminPageDocDto[], void>({
      query: () => ({ url: `${base}/pages` }),
      providesTags: [LIST_TAG],
    }),
    // 200: the saved page with its new Version. Replacing existing guidance needs the Version last read. If a successful save's answer is lost and the shared API layer retries it,
    // the retry gets 409 ConcurrencyConflict (the Version has moved); the refreshed list then shows the saved data.
    upsertPortalAdminPageDoc: builder.mutation<PortalAdminPageDocDto, UpsertPortalAdminPageDocArg>({
      query: ({ applicationPageId, body }) => ({ url: `${base}/pages/${applicationPageId}`, method: 'PUT', body }),
      invalidatesTags: [LIST_TAG],
    }),
  }),
});

export const { useGetPortalAdminPageDocsQuery, useUpsertPortalAdminPageDocMutation } = portalAdminDocumentationApi;
