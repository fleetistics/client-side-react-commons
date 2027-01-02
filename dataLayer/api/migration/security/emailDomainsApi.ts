import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { EmailDomainDto } from '@/client-side.Commons/dataLayer/open-api/models/EmailDomainDto';
import type { EmailDomainListDto } from '@/client-side.Commons/dataLayer/open-api/models/EmailDomainListDto';
import type { EmailDomainSaveDto } from '@/client-side.Commons/dataLayer/open-api/models/EmailDomainSaveDto';

export type { EmailDomainDto, EmailDomainListDto, EmailDomainSaveDto };

// api-server's EmailDomainsController (/api/security/email-domains): the domains the caller's company lets people join from.
// An empty list means nothing is checked. Errors: 400 ValidationFailed (errors.Domain, errors.Note), 404 EmailDomainNotFound.
const base = APP_CONFIG.BASE_API_URL + 'security/email-domains';
const once = { retryCondition: () => false };
// What the list decides elsewhere ("Blocked" on invitations and requests) is read again with it.
const changed = ['EmailDomains', { type: 'Join', id: 'INVITATIONS' }, { type: 'Join', id: 'REQUESTS' }] as const;

export const emailDomainsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getEmailDomains: builder.query<EmailDomainListDto, void>({
      query: () => ({ url: base }),
      providesTags: ['EmailDomains'],
    }),
    addEmailDomain: builder.mutation<void, EmailDomainSaveDto>({
      query: (body) => ({ url: base, method: 'POST', body }),
      extraOptions: once,
      invalidatesTags: [...changed],
    }),
    saveEmailDomain: builder.mutation<void, { id: number; body: EmailDomainSaveDto }>({
      query: ({ id, body }) => ({ url: `${base}/${id}`, method: 'PUT', body }),
      extraOptions: once,
      invalidatesTags: [...changed],
    }),
    deleteEmailDomain: builder.mutation<void, number>({
      query: (id) => ({ url: `${base}/${id}`, method: 'DELETE' }),
      extraOptions: once,
      invalidatesTags: [...changed],
    }),
  }),
});

export const { useGetEmailDomainsQuery, useAddEmailDomainMutation, useSaveEmailDomainMutation, useDeleteEmailDomainMutation } = emailDomainsApi;
