import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { RoadsideLogDto } from '@/client-side.Commons/dataLayer/open-api/models/RoadsideLogDto';
import type { RoadsideLogRowDto } from '@/client-side.Commons/dataLayer/open-api/models/RoadsideLogRowDto';

export type { RoadsideLogDto, RoadsideLogRowDto };
export type RoadsideLogSort = 'start' | 'response' | 'downtime' | 'cost';
export type RoadsideLogFilter = {
  status?: number;
  search?: string;
  from?: string;
  to?: string;
  sort?: RoadsideLogSort;
  descending?: boolean;
};
export type RoadsideCsvFile = { text: string; fileName: string };

// api-server's RoadsideLogController (/api/roadside/events/log). 400 ValidationFailed for a bad filter.
const base = APP_CONFIG.BASE_API_URL + 'roadside/events/log';

export const roadsideLogApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getRoadsideLog: builder.query<RoadsideLogDto, RoadsideLogFilter & { page: number; pageSize: number }>({
      query: (params) => ({ url: base, params }),
      providesTags: ['RoadsideEvents'],
    }),
    // A CSV file (text/csv) of every matching event, read as text with the server's file name; a refusal stays the server's ProblemDetails.
    exportRoadsideLog: builder.query<RoadsideCsvFile, RoadsideLogFilter>({
      query: (params) => ({
        url: `${base}/export`,
        params,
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
          return { text, fileName: match?.[1] ?? 'roadside-log.csv' };
        },
      }),
      transformResponse: (value: unknown) => value as RoadsideCsvFile,
      keepUnusedDataFor: 0,
    }),
  }),
});

export const { useGetRoadsideLogQuery, useLazyExportRoadsideLogQuery } = roadsideLogApi;
