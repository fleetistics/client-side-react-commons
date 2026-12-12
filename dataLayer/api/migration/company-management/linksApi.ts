import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { LinkCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/LinkCreateDto';
import type { LinkDto } from '@/client-side.Commons/dataLayer/open-api/models/LinkDto';
import type { LinkPatchDto } from '@/client-side.Commons/dataLayer/open-api/models/LinkPatchDto';

// api-server's LinksController (/api/company/links): links to other places with an optional last valid day. The server stores and lists only: "Expired" is decided by the portal
// (ExpirationDate before the company's today). Any member of the company may call. Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.Name, Url, Description, ExpirationDate), NoCompany (writes only; reads answer []); 404 LinkNotFound; 409 LinkChanged (the list reloads).
// 401 is handled by the shared API layer.
const base = APP_CONFIG.BASE_API_URL + 'company/links';

const LIST_TAG = { type: 'Links', id: 'LIST' } as const;

export type { LinkDto, LinkCreateDto, LinkPatchDto };

export const linksApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: the company's links, newest first.
    getLinks: builder.query<LinkDto[], void>({
      query: () => ({ url: base }),
      providesTags: [LIST_TAG],
    }),
    // 201: the new link. There is no uniqueness: a repeat after a lost response creates a second row; the list shows it and the user removes one.
    createLink: builder.mutation<LinkDto, LinkCreateDto>({
      query: (body) => ({ url: base, method: 'POST', body }),
      invalidatesTags: [LIST_TAG],
    }),
    // 200: the full link after the change (the expiry popover sends only ExpirationDate). Also invalidates on an error, so 404 and 409 reload.
    patchLink: builder.mutation<LinkDto, { id: number; patch: LinkPatchDto }>({
      query: ({ id, patch }) => ({ url: `${base}/${id}`, method: 'PATCH', body: patch }),
      invalidatesTags: () => [LIST_TAG],
    }),
    // 204: nothing. A repeat answers 404 LinkNotFound (already gone), so the list reloads on an error too.
    deleteLink: builder.mutation<void, number>({
      query: (id) => ({ url: `${base}/${id}`, method: 'DELETE' }),
      invalidatesTags: () => [LIST_TAG],
    }),
  }),
});

export const { useGetLinksQuery, useCreateLinkMutation, usePatchLinkMutation, useDeleteLinkMutation } = linksApi;
