import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { KioskEntryCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/KioskEntryCreateDto';
import type { KioskEntryDto } from '@/client-side.Commons/dataLayer/open-api/models/KioskEntryDto';
import type { KioskEntryPageDto } from '@/client-side.Commons/dataLayer/open-api/models/KioskEntryPageDto';
import type { KioskGuestCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/KioskGuestCreateDto';
import type { KioskGuestDto } from '@/client-side.Commons/dataLayer/open-api/models/KioskGuestDto';
import type { KioskGuestPageDto } from '@/client-side.Commons/dataLayer/open-api/models/KioskGuestPageDto';
import type { KioskPersonDetailDto } from '@/client-side.Commons/dataLayer/open-api/models/KioskPersonDetailDto';
import type { KioskPersonDto } from '@/client-side.Commons/dataLayer/open-api/models/KioskPersonDto';
import type { KioskSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/KioskSummaryDto';

// api-server's KioskController (/api/kiosk): the time clock of the caller's company, on a shared device. Any member may call. Nothing is deleted.
// Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.<field>); 404 PersonNotFound, EntryNotFound, PhotoNotFound;
//   409 UnusualOrder, RequestOverlaps (errors.PtoStartDate), EntryChanged, DecidedInTimeOff; 503 FileStorageUnavailable. 401 is handled by the shared API layer.
// OccurredDate, StatusDate, ChangedDate and LastActionDate are unix seconds; PtoStartDate, PtoEndDate, from and to are calendar dates of the company.
const base = APP_CONFIG.BASE_API_URL + 'kiosk';

export type {
  KioskEntryCreateDto, KioskEntryDto, KioskEntryPageDto, KioskGuestCreateDto, KioskGuestDto, KioskGuestPageDto, KioskPersonDetailDto, KioskPersonDto, KioskSummaryDto,
};

export type KioskEntryListQuery = { departmentId?: number; statusId?: number; from?: string; to?: string; page: number };

/** A picture becomes an object URL, so no picture bytes go into the store; an error body stays the server's readable ProblemDetails. */
async function pictureUrlOrProblem(response: Response): Promise<unknown> {
  if (response.ok) return URL.createObjectURL(await response.blob());
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export const kioskApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: at most eight members; nothing for less than two letters. Not kept: the next person must not see it.
    searchKioskPeople: builder.query<KioskPersonDto[], string>({
      query: (search) => ({ url: `${base}/people`, params: { search } }),
      keepUnusedDataFor: 0,
    }),
    // 200: the person with their last action.
    getKioskPerson: builder.query<KioskPersonDetailDto, number>({
      query: (userId) => ({ url: `${base}/people/${userId}` }),
      providesTags: ['Kiosk'],
      keepUnusedDataFor: 0,
    }),
    // 200: the stored entry, also for a RequestKey that was sent before. The screen decides about retries, so none here.
    createKioskEntry: builder.mutation<KioskEntryDto, KioskEntryCreateDto>({
      query: (body) => ({ url: `${base}/entries`, method: 'POST', body }),
      extraOptions: { retryCondition: () => false },
      // Also after an error: the entry may have been saved although the answer did not arrive. PTO makes a time-off request.
      invalidatesTags: ['Kiosk', 'TimeOff'],
    }),
    // 200: the stored visit, also for a RequestKey that was sent before.
    createKioskGuest: builder.mutation<KioskGuestDto, KioskGuestCreateDto>({
      query: (body) => ({ url: `${base}/guests`, method: 'POST', body }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: ['Kiosk'],
    }),
    // 200: twenty entries, the newest first.
    getKioskEntries: builder.query<KioskEntryPageDto, KioskEntryListQuery>({
      query: (params) => ({ url: `${base}/entries`, params }),
      providesTags: ['Kiosk', 'TimeOff'],
    }),
    // 200: the entry with its changes of status.
    getKioskEntry: builder.query<KioskEntryDto, number>({
      query: (id) => ({ url: `${base}/entries/${id}` }),
      providesTags: ['Kiosk', 'TimeOff'],
    }),
    // 200. SeenStatusId is the status that was on screen.
    changeKioskEntryStatus: builder.mutation<KioskEntryDto, { id: number; statusId: number; seenStatusId: number; note?: string }>({
      query: ({ id, statusId, seenStatusId, note }) => ({
        url: `${base}/entries/${id}/status`, method: 'POST', body: { StatusId: statusId, SeenStatusId: seenStatusId, Note: note },
      }),
      // Also after an error, so a refusal shows what is there now.
      invalidatesTags: ['Kiosk'],
    }),
    // 200: twenty visits, the newest first.
    getKioskGuests: builder.query<KioskGuestPageDto, { from?: string; to?: string; page: number }>({
      query: (params) => ({ url: `${base}/guests`, params }),
      providesTags: ['Kiosk'],
    }),
    // 200: the figures of all entries and the departments for the filter.
    getKioskSummary: builder.query<KioskSummaryDto, void>({
      query: () => ({ url: `${base}/summary` }),
      providesTags: ['Kiosk', 'TimeOff'],
    }),
    // 200: the picture as an object URL that lives as long as something shows it. It has no tag: a stored picture never changes.
    getKioskPicture: builder.query<string, { kind: 'entries' | 'guests'; id: number }>({
      query: ({ kind, id }) => ({ url: `${base}/${kind}/${id}/photo`, responseHandler: pictureUrlOrProblem }),
      extraOptions: { retryCondition: () => false },
      keepUnusedDataFor: 0,
      async onCacheEntryAdded(_arg, { cacheDataLoaded, cacheEntryRemoved, getCacheEntry }) {
        try {
          await cacheDataLoaded;
        } catch {
          return;
        }
        const url = getCacheEntry().data;
        await cacheEntryRemoved;
        if (url) URL.revokeObjectURL(url);
      },
    }),
  }),
});

export const {
  useSearchKioskPeopleQuery, useGetKioskPersonQuery, useCreateKioskEntryMutation, useCreateKioskGuestMutation, useGetKioskEntriesQuery, useGetKioskEntryQuery,
  useChangeKioskEntryStatusMutation, useGetKioskGuestsQuery, useGetKioskSummaryQuery, useGetKioskPictureQuery,
} = kioskApi;
