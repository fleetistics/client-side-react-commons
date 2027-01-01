import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { FieldAppAlertDto } from '@/client-side.Commons/dataLayer/open-api/models/FieldAppAlertDto';
import type { FieldAppDeviceDto } from '@/client-side.Commons/dataLayer/open-api/models/FieldAppDeviceDto';
import type { FieldAppFiguresDto } from '@/client-side.Commons/dataLayer/open-api/models/FieldAppFiguresDto';
import type { FieldAppRecordDto } from '@/client-side.Commons/dataLayer/open-api/models/FieldAppRecordDto';
import type { FieldAppRecordPageDto } from '@/client-side.Commons/dataLayer/open-api/models/FieldAppRecordPageDto';
import type { FieldAppTrackDto } from '@/client-side.Commons/dataLayer/open-api/models/FieldAppTrackDto';
import type { FieldAppTrackPointDto } from '@/client-side.Commons/dataLayer/open-api/models/FieldAppTrackPointDto';

export type { FieldAppAlertDto, FieldAppDeviceDto, FieldAppFiguresDto, FieldAppRecordDto, FieldAppRecordPageDto, FieldAppTrackDto, FieldAppTrackPointDto };
export type FieldAppRecordFilter = { type?: string; q?: string; from?: string; to?: string; status?: 'active' };
export type FieldAppCsvFile = { text: string; fileName: string };

// api-server's FieldAppController (/api/field-app): the phones, open emergency alerts and field records of the caller's company.
// The phones follow the company map: 403 CompanyMapForbidden, 410 CompanyMapGone. Errors: 404 DeviceNotFound or AlertNotFound, 409 AlertEnded.
const base = APP_CONFIG.BASE_API_URL + 'field-app';

export const fieldAppApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getFieldAppDevices: builder.query<FieldAppDeviceDto[], void>({
      query: () => `${base}/devices`,
      providesTags: ['FieldApp'],
    }),
    // No tag: a track is read when its phone is opened and again only when asked for.
    getFieldAppTrack: builder.query<FieldAppTrackDto, number>({
      query: (id) => `${base}/devices/${id}/track`,
    }),
    getFieldAppAlerts: builder.query<FieldAppAlertDto[], void>({
      query: () => `${base}/alerts`,
      providesTags: ['FieldApp'],
    }),
    acknowledgeFieldAppAlert: builder.mutation<FieldAppAlertDto, number>({
      query: (id) => ({ url: `${base}/alerts/${id}/acknowledge`, method: 'POST' }),
      invalidatesTags: ['FieldApp'],
    }),
    getFieldAppRecords: builder.query<FieldAppRecordPageDto, FieldAppRecordFilter & { page: number }>({
      query: (params) => ({ url: `${base}/records`, params }),
      providesTags: ['FieldApp'],
    }),
    // A CSV file (text/csv), read as text with the server's file name. Run it through `.unwrap()`.
    exportFieldAppRecords: builder.query<FieldAppCsvFile, FieldAppRecordFilter>({
      query: (params) => ({
        url: `${base}/records/export`,
        params,
        responseHandler: async (response: Response) => {
          const text = await response.text();
          const match = /filename="?([^";]+)"?/i.exec(response.headers.get('Content-Disposition') ?? '');
          return { text, fileName: match?.[1] ?? 'field-app-records.csv' };
        },
      }),
      transformResponse: (value: unknown) => value as FieldAppCsvFile,
    }),
    getFieldAppFigures: builder.query<FieldAppFiguresDto, void>({
      query: () => `${base}/figures`,
      providesTags: ['FieldApp'],
    }),
  }),
});

export const {
  useGetFieldAppDevicesQuery,
  useGetFieldAppTrackQuery,
  useGetFieldAppAlertsQuery,
  useAcknowledgeFieldAppAlertMutation,
  useGetFieldAppRecordsQuery,
  useLazyExportFieldAppRecordsQuery,
  useGetFieldAppFiguresQuery,
} = fieldAppApi;
