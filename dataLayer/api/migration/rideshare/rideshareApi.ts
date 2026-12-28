import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { RideshareAssetConflictDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareAssetConflictDto';
import type { RideshareAssetDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareAssetDto';
import type { RideshareAssetListDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareAssetListDto';
import type { RideshareAssetSaveDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareAssetSaveDto';
import type { RideshareBoardAssetDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareBoardAssetDto';
import type { RideshareBoardDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareBoardDto';
import type { RideshareCheckDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareCheckDto';
import type { RideshareDashboardDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareDashboardDto';
import type { RideshareEmailDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareEmailDto';
import type { RideshareFiguresDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareFiguresDto';
import type { RideshareFileDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareFileDto';
import type { RideshareInspectionDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareInspectionDto';
import type { RideshareIssueDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareIssueDto';
import type { RideshareKeysSaveDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareKeysSaveDto';
import type { RideshareOptionsDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareOptionsDto';
import type { RideshareReminderDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareReminderDto';
import type { RideshareReportsDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareReportsDto';
import type { RideshareReservationDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareReservationDto';
import type { RideshareReservationPageDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareReservationPageDto';
import type { RideshareReservationRowDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareReservationRowDto';
import type { RideshareReservationSaveDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareReservationSaveDto';
import type { RideshareSettingsDto } from '@/client-side.Commons/dataLayer/open-api/models/RideshareSettingsDto';

export type {
  RideshareAssetConflictDto,
  RideshareAssetDto,
  RideshareAssetListDto,
  RideshareAssetSaveDto,
  RideshareBoardAssetDto,
  RideshareBoardDto,
  RideshareCheckDto,
  RideshareDashboardDto,
  RideshareEmailDto,
  RideshareFiguresDto,
  RideshareFileDto,
  RideshareInspectionDto,
  RideshareIssueDto,
  RideshareKeysSaveDto,
  RideshareOptionsDto,
  RideshareReminderDto,
  RideshareReportsDto,
  RideshareReservationDto,
  RideshareReservationPageDto,
  RideshareReservationRowDto,
  RideshareReservationSaveDto,
  RideshareSettingsDto,
};
export type RideshareCsvFile = { text: string; fileName: string };

// api-server's RideshareController (/api/rideshare). Errors: 400 ValidationFailed (errors.<field>), 404 ReservationNotFound or AssetNotFound, 409 with
// the reason as code. Creating, cancelling, checking out and in and photo uploads are [Idempotent].
const base = APP_CONFIG.BASE_API_URL + 'rideshare';
const reservations = `${base}/reservations`;

// Everything that counts or lists reservations and assets, apart from each open reservation and the settings.
const LIST = { type: 'Rideshare' as const, id: 'list' };
const SETTINGS = { type: 'Rideshare' as const, id: 'settings' };

/** A photo of up to 10 MB does not fit the shared 10 s limit, and is not sent or read three times on a failure. */
const FILE_TIMEOUT_MS = 5 * 60 * 1000;

/** A file becomes an object URL, so no file bytes go into the store; an error body stays the server's readable ProblemDetails. */
async function fileUrlOrProblem(response: Response): Promise<unknown> {
  if (response.ok) return URL.createObjectURL(await response.blob());
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/** A version is a number that only grows. */
const versionOf = (value: RideshareReservationDto) => BigInt(value.Version || '0');

export const rideshareApi = apiSlice.injectEndpoints({
  endpoints: (builder) => {
    /**
     * A change answers with the whole reservation. It goes into the cache at once, so that a window or a next step starts from it; a read that is still
     * under way may be from before, so the answer is checked again when it has arrived. After an error everything is read again.
     */
    const keepAnswer = async (
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      { dispatch, queryFulfilled }: { dispatch: any; queryFulfilled: PromiseLike<{ data: RideshareReservationDto }> },
    ) => {
      try {
        const { data } = await queryFulfilled;
        const id = data.Id!;
        const older = dispatch(rideshareApi.util.getRunningQueryThunk('getRideshareReservation', id));
        const keep = async () => {
          const before = dispatch((_: unknown, getState: () => never) => rideshareApi.endpoints.getRideshareReservation.select(id)(getState()).data);
          if (!before || versionOf(before) <= versionOf(data)) await dispatch(rideshareApi.util.upsertQueryData('getRideshareReservation', id, data));
        };
        await keep();
        dispatch(rideshareApi.util.invalidateTags([LIST]));
        if (older) {
          await older;
          await keep();
        }
      } catch {
        dispatch(rideshareApi.util.invalidateTags(['Rideshare']));
      }
    };

    return {
      getRideshareFigures: builder.query<RideshareFiguresDto, void>({
        query: () => `${base}/figures`,
        providesTags: [LIST],
      }),
      getRideshareDashboard: builder.query<RideshareDashboardDto, void>({
        query: () => `${base}/dashboard`,
        providesTags: [LIST],
      }),
      getRideshareBoard: builder.query<RideshareBoardDto, { from?: string; showExcluded: boolean }>({
        query: (params) => ({ url: `${base}/board`, params: params.from ? params : { showExcluded: params.showExcluded } }),
        providesTags: [LIST],
      }),
      getRideshareReservations: builder.query<RideshareReservationPageDto, { filter?: number; page: number }>({
        query: ({ filter, page }) => ({ url: reservations, params: filter ? { filter, page } : { page } }),
        providesTags: [LIST],
      }),
      getRideshareReservation: builder.query<RideshareReservationDto, number>({
        query: (id) => `${reservations}/${id}`,
        providesTags: (_result, _error, id) => [{ type: 'Rideshare', id }],
      }),
      getRideshareOptions: builder.query<RideshareOptionsDto, void>({
        query: () => `${base}/options`,
        providesTags: [LIST],
      }),
      getRideshareAssets: builder.query<RideshareAssetListDto, void>({
        query: () => `${base}/assets`,
        providesTags: [LIST],
      }),
      saveRideshareAsset: builder.mutation<RideshareAssetDto, { assetId: number; body: RideshareAssetSaveDto }>({
        query: ({ assetId, body }) => ({ url: `${base}/assets/${assetId}`, method: 'PUT', body }),
        extraOptions: { retryCondition: () => false },
        async onQueryStarted({ assetId }, { dispatch, queryFulfilled }) {
          try {
            const { data } = await queryFulfilled;
            dispatch(rideshareApi.util.updateQueryData('getRideshareAssets', undefined, (list) => {
              const index = list.Items?.findIndex((a) => a.Id === assetId) ?? -1;
              if (index >= 0) list.Items![index] = data;
            }));
          } catch {
            // The list is read again below.
          }
          dispatch(rideshareApi.util.invalidateTags(['Rideshare']));
        },
      }),
      createRideshareReservation: builder.mutation<RideshareReservationDto, { body: RideshareReservationSaveDto; key: string }>({
        query: ({ body, key }) => ({ url: reservations, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
        onQueryStarted: (_arg, api) => keepAnswer(api),
      }),
      updateRideshareReservation: builder.mutation<RideshareReservationDto, { id: number; body: RideshareReservationSaveDto }>({
        query: ({ id, body }) => ({ url: `${reservations}/${id}`, method: 'PUT', body }),
        // A repeat of a saved change would be refused as someone else's.
        extraOptions: { retryCondition: () => false },
        onQueryStarted: (_arg, api) => keepAnswer(api),
      }),
      cancelRideshareReservation: builder.mutation<RideshareReservationDto, { id: number; version: string; key: string }>({
        query: ({ id, version, key }) => ({ url: `${reservations}/${id}/cancel`, method: 'POST', body: { Version: version }, headers: { 'Idempotency-Key': key } }),
        onQueryStarted: (_arg, api) => keepAnswer(api),
      }),
      inspectRideshareReservation: builder.mutation<RideshareReservationDto, { id: number; stage: 'check-out' | 'check-in'; body: RideshareCheckDto; key: string }>({
        query: ({ id, stage, body, key }) => ({ url: `${reservations}/${id}/${stage}`, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
        onQueryStarted: (_arg, api) => keepAnswer(api),
      }),
      // The request body is the file itself. [Idempotent].
      addRideshareFile: builder.mutation<RideshareFileDto, { reservationId: number; stage: number; file: File; key: string }>({
        query: ({ reservationId, stage, file, key }) => ({
          url: `${reservations}/${reservationId}/files`,
          params: { stage },
          method: 'POST',
          body: new Blob([file], { type: 'application/octet-stream' }),
          headers: { 'X-File-Name': encodeURIComponent(file.name), 'Idempotency-Key': key },
          timeout: FILE_TIMEOUT_MS,
        }),
        extraOptions: { retryCondition: () => false },
        // Also after an error: the file may have arrived although the answer did not.
        invalidatesTags: (_result, _error, arg) => [{ type: 'Rideshare', id: arg.reservationId }],
      }),
      removeRideshareFile: builder.mutation<void, { reservationId: number; fileId: number }>({
        query: ({ reservationId, fileId }) => ({ url: `${reservations}/${reservationId}/files/${fileId}`, method: 'DELETE' }),
        invalidatesTags: (_result, _error, arg) => [{ type: 'Rideshare', id: arg.reservationId }],
      }),
      // The photo as an object URL that lives as long as something shows it. It has no tag: a stored file never changes.
      getRideshareFile: builder.query<string, { reservationId: number; fileId: number }>({
        query: ({ reservationId, fileId }) => ({ url: `${reservations}/${reservationId}/files/${fileId}`, responseHandler: fileUrlOrProblem, timeout: FILE_TIMEOUT_MS }),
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
      getRideshareSettings: builder.query<RideshareSettingsDto, void>({
        query: () => `${base}/settings`,
        providesTags: [SETTINGS],
      }),
      saveRideshareReminder: builder.mutation<RideshareSettingsDto, { id: number; body: RideshareReminderDto }>({
        query: ({ id, body }) => ({ url: `${base}/settings/reminders/${id}`, method: 'PUT', body }),
        async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
          try {
            const { data } = await queryFulfilled;
            await dispatch(rideshareApi.util.upsertQueryData('getRideshareSettings', undefined, data));
          } catch {
            dispatch(rideshareApi.util.invalidateTags([SETTINGS]));
          }
        },
      }),
      saveRideshareKeys: builder.mutation<RideshareSettingsDto, RideshareKeysSaveDto>({
        query: (body) => ({ url: `${base}/settings/keys`, method: 'PUT', body }),
        extraOptions: { retryCondition: () => false },
        async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
          try {
            const { data } = await queryFulfilled;
            await dispatch(rideshareApi.util.upsertQueryData('getRideshareSettings', undefined, data));
          } catch {
            dispatch(rideshareApi.util.invalidateTags([SETTINGS]));
          }
        },
      }),
      getRideshareReports: builder.query<RideshareReportsDto, void>({
        query: () => `${base}/reports`,
        providesTags: [LIST],
      }),
      // A CSV file of every reservation, read as text with the server's file name; a refusal stays the server's ProblemDetails.
      exportRideshareReservations: builder.query<RideshareCsvFile, void>({
        query: () => ({
          url: `${base}/reports/export`,
          responseHandler: async (response: Response) => {
            const text = await response.text();
            if (!response.ok) {
              try {
                return JSON.parse(text);
              } catch {
                return text || null;
              }
            }
            const match = /filename="?([^";]+)"?/i.exec(response.headers.get('Content-Disposition') ?? '');
            return { text, fileName: match?.[1] ?? 'rideshare-reservations.csv' };
          },
        }),
        transformResponse: (value: unknown) => value as RideshareCsvFile,
        keepUnusedDataFor: 0,
      }),
    };
  },
});

export const {
  useGetRideshareFiguresQuery,
  useGetRideshareDashboardQuery,
  useGetRideshareBoardQuery,
  useGetRideshareReservationsQuery,
  useGetRideshareReservationQuery,
  useGetRideshareOptionsQuery,
  useGetRideshareAssetsQuery,
  useSaveRideshareAssetMutation,
  useCreateRideshareReservationMutation,
  useUpdateRideshareReservationMutation,
  useCancelRideshareReservationMutation,
  useInspectRideshareReservationMutation,
  useAddRideshareFileMutation,
  useRemoveRideshareFileMutation,
  useGetRideshareFileQuery,
  useGetRideshareSettingsQuery,
  useSaveRideshareReminderMutation,
  useSaveRideshareKeysMutation,
  useGetRideshareReportsQuery,
  useLazyExportRideshareReservationsQuery,
} = rideshareApi;
