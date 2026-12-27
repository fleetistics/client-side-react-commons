import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { TimeOffCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/TimeOffCreateDto';
import type { TimeOffPageDto } from '@/client-side.Commons/dataLayer/open-api/models/TimeOffPageDto';
import type { TimeOffRowDto } from '@/client-side.Commons/dataLayer/open-api/models/TimeOffRowDto';
import type { TimeOffSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/TimeOffSummaryDto';

// api-server's TimeOffRequestsController (/api/time-off/requests): time off of the caller's company. Any member may call. There is no edit and no delete.
// Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.<field>); 404 RequestNotFound;
//   409 RequestOverlaps (errors.StartDate), OwnRequest, NotOwnRequest, RequestNotPending, RequestStarted. 401 is handled by the shared API layer.
// StartDate, EndDate and Today are calendar dates; CreationDate and DecidedDate are unix seconds.
const base = APP_CONFIG.BASE_API_URL + 'time-off/requests';

export type { TimeOffCreateDto, TimeOffPageDto, TimeOffRowDto, TimeOffSummaryDto };

export type TimeOffSort = 'request' | 'employee' | 'type' | 'start' | 'end' | 'days' | 'when' | 'status' | 'approver' | 'submitted';
export type TimeOffListQuery = {
  scope: 'mine' | 'team'; when?: string; statusId?: number; search?: string; sort?: TimeOffSort; descending?: boolean; page: number; pageSize: number;
};

export const timeOffApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: one page and the number of matching requests.
    getTimeOffRequests: builder.query<TimeOffPageDto, TimeOffListQuery>({
      query: (params) => ({ url: base, params }),
      providesTags: ['TimeOff'],
    }),
    // 200: the figures of both tabs and the company's date. No filter changes them.
    getTimeOffSummary: builder.query<TimeOffSummaryDto, void>({
      query: () => ({ url: `${base}/summary` }),
      providesTags: ['TimeOff'],
    }),
    // 201. [Idempotent]: `key` is a GUID sent as the Idempotency-Key header; a retry resends it, a new one after a final answer.
    createTimeOffRequest: builder.mutation<TimeOffRowDto, TimeOffCreateDto & { key: string }>({
      query: ({ key, ...body }) => ({ url: base, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      invalidatesTags: ['TimeOff'],
    }),
    // 200: approved, or denied with a note. The same decision sent twice does no harm.
    decideTimeOffRequest: builder.mutation<TimeOffRowDto, { id: number; approve: boolean; note?: string }>({
      query: ({ id, approve, note }) => ({ url: `${base}/${id}/${approve ? 'approve' : 'deny'}`, method: 'POST', body: { Note: note } }),
      // Also after an error, so a refusal shows what is there now.
      invalidatesTags: ['TimeOff'],
    }),
    // 200.
    cancelTimeOffRequest: builder.mutation<TimeOffRowDto, number>({
      query: (id) => ({ url: `${base}/${id}/cancel`, method: 'POST' }),
      invalidatesTags: ['TimeOff'],
    }),
  }),
});

export const {
  useGetTimeOffRequestsQuery,
  useGetTimeOffSummaryQuery,
  useCreateTimeOffRequestMutation,
  useDecideTimeOffRequestMutation,
  useCancelTimeOffRequestMutation,
} = timeOffApi;
