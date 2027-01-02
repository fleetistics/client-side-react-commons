import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { PersonalInfoDto } from '@/client-side.Commons/dataLayer/open-api/models/PersonalInfoDto';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

// api-server's PersonalInfoController (/api/my-personal-info): the signed-in person's own private data. Nothing of it is kept in the cache.
const base = APP_CONFIG.BASE_API_URL + 'my-personal-info';

const TAG = { type: 'User', id: 'PERSONAL_INFO' } as const;

export const personalInfoApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMyPersonalInfo: builder.query<PersonalInfoDto, void>({
      query: () => base,
      keepUnusedDataFor: 0,
      providesTags: [TAG],
    }),
    saveMyPersonalInfo: builder.mutation<PersonalInfoDto, PersonalInfoDto>({
      query: (body) => ({ url: base, method: 'PUT', body }),
      invalidatesTags: [TAG],
    }),
  }),
});

export const { useGetMyPersonalInfoQuery, useSaveMyPersonalInfoMutation } = personalInfoApi;
