import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { RideshareBreakdownDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareBreakdownDto';
import type { RideshareBreakdownSaveDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareBreakdownSaveDto';
import type { RideshareKeyBoxCodeDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareKeyBoxCodeDto';
import type { RideshareKeyBoxDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareKeyBoxDto';
import type { RideshareKeyBoxListDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareKeyBoxListDto';
import type { RideshareKeyBoxSaveDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareKeyBoxSaveDto';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

export type { RideshareBreakdownDto, RideshareBreakdownSaveDto, RideshareKeyBoxDto, RideshareKeyBoxListDto, RideshareKeyBoxSaveDto };

// api-server's RideshareKeysController: key boxes and breakdown help. Changes are for supervisors and higher (403 SupervisorRequired); the server says
// who that is (CanManage of the breakdown help). 409 Changed (someone else saved first) or SerialTaken, 404 KeyBoxNotFound or AssetNotFound.
const base = APP_CONFIG.BASE_API_URL + 'rideshare';
const boxes = `${base}/key-boxes`;
const help = `${base}/breakdown-help`;

const BOXES = { type: 'Rideshare' as const, id: 'key-boxes' };
const HELP = { type: 'Rideshare' as const, id: 'breakdown-help' };
const once = { retryCondition: () => false };

export const keyBoxApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getRideshareKeyBoxes: builder.query<RideshareKeyBoxListDto, void>({
      query: () => boxes,
      providesTags: [BOXES],
    }),
    // A mutation although it reads: the code then stays out of the query cache. Reset it as soon as the answer is taken.
    readRideshareKeyBoxCode: builder.mutation<RideshareKeyBoxCodeDto, number>({
      query: (id) => ({ url: `${boxes}/${id}/code`, method: 'GET' }),
      extraOptions: once,
    }),
    // 204. A new box when there is no id. An empty code keeps the stored one.
    saveRideshareKeyBox: builder.mutation<void, { id?: number; body: RideshareKeyBoxSaveDto }>({
      query: ({ id, body }) => ({ url: id ? `${boxes}/${id}` : boxes, method: id ? 'PUT' : 'POST', body }),
      extraOptions: once,
      // Also after an error: what is shown may be out of date.
      invalidatesTags: ['Rideshare'],
    }),
    removeRideshareKeyBox: builder.mutation<void, { id: number; version: string }>({
      query: ({ id, version }) => ({ url: `${boxes}/${id}`, method: 'DELETE', params: { version } }),
      extraOptions: once,
      invalidatesTags: ['Rideshare'],
    }),
    getRideshareBreakdownHelp: builder.query<RideshareBreakdownDto, void>({
      query: () => help,
      providesTags: [HELP],
      keepUnusedDataFor: 0,
    }),
    saveRideshareBreakdownHelp: builder.mutation<void, RideshareBreakdownSaveDto>({
      query: (body) => ({ url: help, method: 'PUT', body }),
      extraOptions: once,
      invalidatesTags: ['Rideshare'],
    }),
  }),
});

export const {
  useGetRideshareKeyBoxesQuery,
  useReadRideshareKeyBoxCodeMutation,
  useSaveRideshareKeyBoxMutation,
  useRemoveRideshareKeyBoxMutation,
  useGetRideshareBreakdownHelpQuery,
  useSaveRideshareBreakdownHelpMutation,
} = keyBoxApi;
