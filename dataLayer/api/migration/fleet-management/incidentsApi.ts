import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { IncidentChangeDto } from '@/client-side.Commons/dataLayer/open-api/models/IncidentChangeDto';
import type { IncidentCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/IncidentCreateDto';
import type { IncidentDepartmentDto } from '@/client-side.Commons/dataLayer/open-api/models/IncidentDepartmentDto';
import type { IncidentDto } from '@/client-side.Commons/dataLayer/open-api/models/IncidentDto';
import type { IncidentFileDto } from '@/client-side.Commons/dataLayer/open-api/models/IncidentFileDto';
import type { IncidentPageDto } from '@/client-side.Commons/dataLayer/open-api/models/IncidentPageDto';
import type { IncidentPatchDto } from '@/client-side.Commons/dataLayer/open-api/models/IncidentPatchDto';
import type { IncidentRowDto } from '@/client-side.Commons/dataLayer/open-api/models/IncidentRowDto';
import type { IncidentShareDto } from '@/client-side.Commons/dataLayer/open-api/models/IncidentShareDto';
import type { IncidentSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/IncidentSummaryDto';

// api-server's IncidentsController (/api/fleet/incidents): the incidents of the caller's company (Fleet > Incidents). Any member may call. Nothing is deleted.
// Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.<field>), AssetNotFound (errors.AssetId), DriverNotMember (errors.DriverUserId), FileRejected (errors.File),
//   DepartmentWithoutEmail (errors.DepartmentIds); 404 IncidentNotFound, FileNotFound, FileMissing; 409 IncidentChanged, TooManyFiles;
//   503 FileStorageUnavailable, EmailNotAvailable. 401 is handled by the shared API layer.
// Dates of an incident are the company's calendar date and clock time; CreationDate, ChangedDate and SharedDate are unix seconds.
const base = APP_CONFIG.BASE_API_URL + 'fleet/incidents';

export type { IncidentChangeDto, IncidentCreateDto, IncidentDepartmentDto, IncidentDto, IncidentFileDto, IncidentPageDto, IncidentPatchDto, IncidentRowDto, IncidentShareDto, IncidentSummaryDto };

export type IncidentSort = 'incident' | 'type' | 'asset' | 'driver' | 'severity' | 'status' | 'shared' | 'reported';
export type IncidentFilter = { search?: string; typeId?: number; statusId?: number; sort: IncidentSort; descending: boolean; show?: 'open' | 'critical' | 'injuries' | 'month' };

/** A file of up to 100 MB does not fit the shared 10 s limit, and is not sent or read three times on a failure. */
const FILE_TIMEOUT_MS = 30 * 60 * 1000;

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

export const incidentsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: one page and the number of matching incidents.
    getIncidents: builder.query<IncidentPageDto, IncidentFilter & { page: number; pageSize: number }>({
      query: (params) => ({ url: base, params }),
      providesTags: ['Incidents'],
    }),
    // 200: the tiles and the counts per type, over all incidents.
    getIncidentSummary: builder.query<IncidentSummaryDto, void>({
      query: () => ({ url: `${base}/summary` }),
      providesTags: ['Incidents'],
    }),
    // 200: the incident with its files, history, shares and Version.
    getIncident: builder.query<IncidentDto, number>({
      query: (id) => ({ url: `${base}/${id}` }),
      providesTags: ['Incidents'],
    }),
    // 201. [Idempotent]: `key` is a GUID sent as the Idempotency-Key header; a retry resends it, a new one after a final answer.
    createIncident: builder.mutation<IncidentDto, IncidentCreateDto & { key: string }>({
      query: ({ key, ...body }) => ({ url: base, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      invalidatesTags: ['Incidents'],
    }),
    // 200: only the fields sent change; Version is required.
    patchIncident: builder.mutation<IncidentDto, { id: number; patch: IncidentPatchDto }>({
      query: ({ id, patch }) => ({ url: `${base}/${id}`, method: 'PATCH', body: patch }),
      invalidatesTags: ['Incidents'],
    }),
    // 201: the request body is the file itself. [Idempotent]. The incident's Version does not change.
    addIncidentFile: builder.mutation<IncidentFileDto, { incidentId: number; file: File; key: string }>({
      query: ({ incidentId, file, key }) => ({
        url: `${base}/${incidentId}/files`,
        method: 'POST',
        // The type goes with the body: the shared base query drops a Content-Type header for a body that is not JSON, and the browser would send the file's own type.
        body: new Blob([file], { type: 'application/octet-stream' }),
        headers: { 'X-File-Name': encodeURIComponent(file.name), 'Idempotency-Key': key },
        timeout: FILE_TIMEOUT_MS,
      }),
      extraOptions: { retryCondition: () => false },
      // Also after an error: the file may have arrived although the answer did not.
      invalidatesTags: ['Incidents'],
    }),
    // 200: the file as an object URL that lives as long as something shows it. It has no tag: a stored file never changes.
    getIncidentFile: builder.query<string, { incidentId: number; fileId: number }>({
      query: ({ incidentId, fileId }) => ({ url: `${base}/${incidentId}/files/${fileId}`, responseHandler: fileUrlOrProblem, timeout: FILE_TIMEOUT_MS }),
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
    // 200: always every department.
    getIncidentDepartments: builder.query<IncidentDepartmentDto[], void>({
      query: () => ({ url: `${base}/departments` }),
      providesTags: ['Incidents'],
    }),
    // 200: only the departments sent change.
    saveIncidentDepartments: builder.mutation<IncidentDepartmentDto[], IncidentDepartmentDto[]>({
      query: (departments) => ({ url: `${base}/departments`, method: 'PATCH', body: { Departments: departments } }),
      invalidatesTags: ['Incidents'],
    }),
    // 201: one email to each department. [Idempotent].
    shareIncident: builder.mutation<IncidentDto, { id: number; departmentIds: number[]; note?: string; key: string }>({
      query: ({ id, departmentIds, note, key }) => ({
        url: `${base}/${id}/shares`, method: 'POST', body: { DepartmentIds: departmentIds, Note: note }, headers: { 'Idempotency-Key': key },
      }),
      invalidatesTags: ['Incidents'],
    }),
  }),
});

export const {
  useGetIncidentsQuery, useGetIncidentSummaryQuery, useGetIncidentQuery, useCreateIncidentMutation, usePatchIncidentMutation,
  useAddIncidentFileMutation, useGetIncidentFileQuery, useLazyGetIncidentFileQuery, useGetIncidentDepartmentsQuery, useSaveIncidentDepartmentsMutation, useShareIncidentMutation,
} = incidentsApi;
