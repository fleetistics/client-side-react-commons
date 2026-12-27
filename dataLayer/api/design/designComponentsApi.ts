import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { getErrorStatus } from '@/client-side.Commons/dataLayer/core/apiError';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { DesignAreaDto } from '@/client-side.Commons/dataLayer/open-api/models/DesignAreaDto';
import type { DesignComponentsDto } from '@/client-side.Commons/dataLayer/open-api/models/DesignComponentsDto';
import type { DesignComponentsSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/DesignComponentsSummaryDto';
import type { DesignRouteDto } from '@/client-side.Commons/dataLayer/open-api/models/DesignRouteDto';
import type { DesignRoutePageDto } from '@/client-side.Commons/dataLayer/open-api/models/DesignRoutePageDto';
import type { DesignRoutePagesPutDto } from '@/client-side.Commons/dataLayer/open-api/models/DesignRoutePagesPutDto';
import type { DesignRoutePutDto } from '@/client-side.Commons/dataLayer/open-api/models/DesignRoutePutDto';

// api-server's DesignComponentsController (/api/admin/design-components): the routes of the imported designs, their design
// components and the portal pages they were migrated to, the editor of those page links, and the editor of a route's area, stage and
// statuses. 401 is handled by the shared API layer.
// Errors of the links save: 400 ValidationFailed (PageIds, ExpectedPageIds), 400 PageNotFound, 403 SiteOwnerOnly, 404 DesignRouteNotFound,
// 409 DesignRoutePagesChanged, 409 DesignComponentNotFound.
// Errors of the route save: 400 ValidationFailed (the values), 400 DesignAreaNotFound, 403 SiteOwnerOnly, 404 DesignRouteNotFound,
// 409 DesignRouteChanged, 409 DesignComponentNotFound.
export type { DesignAreaDto, DesignComponentsDto, DesignComponentsSummaryDto, DesignRouteDto, DesignRoutePageDto };

// A 404 or 409 means the list on screen is out of date, so it is refetched after those too.
const outOfDate = (error: unknown) => !error || [404, 409].includes(getErrorStatus(error) ?? 0);

export const designComponentsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: the totals and the routes by route key, of all designs or of one (an unknown design gives an empty list).
    getDesignComponents: builder.query<DesignComponentsDto, { aiDesignId?: number } | void>({
      query: (arg) => ({ url: APP_CONFIG.BASE_API_URL + 'admin/design-components', params: arg ?? undefined }),
      providesTags: [{ type: 'DesignComponents' }],
    }),
    // 204: the route is linked to exactly PageIds. ExpectedPageIds is the set the editor started from.
    updateDesignRoutePages: builder.mutation<void, { routeId: number; body: DesignRoutePagesPutDto }>({
      query: ({ routeId, body }) => ({ url: APP_CONFIG.BASE_API_URL + `admin/design-components/routes/${routeId}/pages`, method: 'PUT', body }),
      invalidatesTags: (_result, error) => (outOfDate(error) ? [{ type: 'DesignComponents' }] : []),
    }),
    // 204: the route has the sent area, stage and status, and its component the sent status. A missing area or stage clears it. The
    // Expected values are the ones the editor was opened with.
    updateDesignRoute: builder.mutation<void, { routeId: number; body: DesignRoutePutDto }>({
      query: ({ routeId, body }) => ({ url: APP_CONFIG.BASE_API_URL + `admin/design-components/routes/${routeId}`, method: 'PUT', body }),
      invalidatesTags: (_result, error) => (outOfDate(error) ? [{ type: 'DesignComponents' }] : []),
    }),
  }),
});

export const { useGetDesignComponentsQuery, useUpdateDesignRoutePagesMutation, useUpdateDesignRouteMutation } = designComponentsApi;
