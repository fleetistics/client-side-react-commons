import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { InviteManyDto } from '@/client-side.Commons/dataLayer/open-api/models/InviteManyDto';
import type { InviteManyResultDto } from '@/client-side.Commons/dataLayer/open-api/models/InviteManyResultDto';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

export const inviteManyApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // At most 50 addresses, each with its own result. The same key with the same body does not invite twice.
    inviteMany: builder.mutation<InviteManyResultDto, { body: InviteManyDto; key: string }>({
      query: ({ body, key }) => ({ url: `${APP_CONFIG.BASE_API_URL}company/join/invitations/batch`, method: 'POST', body, headers: { 'Idempotency-Key': key }, timeout: 60 * 1000 }),
      invalidatesTags: [{ type: 'Join', id: 'INVITATIONS' }],
      // Never repeated by itself: each address gets an email.
      extraOptions: { retryCondition: () => false },
    }),
  }),
});

export const { useInviteManyMutation } = inviteManyApi;
