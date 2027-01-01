import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { CitizenCaseCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/CitizenCaseCreateDto';
import type { CitizenCaseDto } from '@/client-side.Commons/dataLayer/open-api/models/CitizenCaseDto';
import type { CitizenCaseFileDto } from '@/client-side.Commons/dataLayer/open-api/models/CitizenCaseFileDto';
import type { CitizenCasePageDto } from '@/client-side.Commons/dataLayer/open-api/models/CitizenCasePageDto';
import type { CitizenCaseRowDto } from '@/client-side.Commons/dataLayer/open-api/models/CitizenCaseRowDto';
import type { CitizenFiguresDto } from '@/client-side.Commons/dataLayer/open-api/models/CitizenFiguresDto';
import type { CitizenJobDto } from '@/client-side.Commons/dataLayer/open-api/models/CitizenJobDto';
import type { CitizenListsDto } from '@/client-side.Commons/dataLayer/open-api/models/CitizenListsDto';

export type { CitizenCaseCreateDto, CitizenCaseDto, CitizenCaseFileDto, CitizenCasePageDto, CitizenCaseRowDto, CitizenFiguresDto, CitizenJobDto, CitizenListsDto };
export type CitizenCaseFilter = { search?: string; area?: string; status?: number; show?: 'open' | 'urgent' | 'resolved' };
export type CitizenChange =
  | { field: 'status'; body: { Version?: string; StatusId: number } }
  | { field: 'priority'; body: { Version?: string; PriorityId: number } }
  | { field: 'department'; body: { Version?: string; DepartmentCode?: string } };
export type CitizenCsvFile = { text: string; fileName: string };

// api-server's CitizenCasesController (/api/citizen-manager). Errors: 400 ValidationFailed (errors.<field>), 404 CaseNotFound, 409 CaseChanged or
// CaseClosed. Creating, notes, assigning a job and file uploads are [Idempotent].
const base = APP_CONFIG.BASE_API_URL + 'citizen-manager';
const cases = `${base}/cases`;

// The list and the figures, apart from each open case.
const LIST = { type: 'CitizenCases' as const, id: 'list' };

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

/** A version is a number that only grows. */
const versionOf = (value: CitizenCaseDto) => BigInt(value.Version || '0');

export const citizenCasesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => {
    /**
     * A change answers with the whole case. It goes into the case's cache at once, so that the next change starts from it; a read that is still under
     * way may be from before, so the answer is checked again when it has arrived. After an error everything is read again.
     */
    const keepAnswer = async (
      id: number,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      { dispatch, queryFulfilled }: { dispatch: any; queryFulfilled: PromiseLike<{ data: CitizenCaseDto }> },
    ) => {
      try {
        const { data } = await queryFulfilled;
        const older = dispatch(citizenCasesApi.util.getRunningQueryThunk('getCitizenCase', id));
        const keep = () => dispatch(citizenCasesApi.util.updateQueryData('getCitizenCase', id,
          (current) => (versionOf(current) > versionOf(data) ? current : data)));
        keep();
        dispatch(citizenCasesApi.util.invalidateTags([LIST]));
        if (older) {
          await older;
          keep();
        }
      } catch {
        dispatch(citizenCasesApi.util.invalidateTags(['CitizenCases']));
      }
    };

    return {
      getCitizenLists: builder.query<CitizenListsDto, void>({
        query: () => `${base}/lists`,
        keepUnusedDataFor: 3600,
      }),
      getCitizenFigures: builder.query<CitizenFiguresDto, void>({
        query: () => `${base}/figures`,
        providesTags: [LIST],
      }),
      getCitizenCases: builder.query<CitizenCasePageDto, CitizenCaseFilter & { page: number; pageSize: number }>({
        query: (params) => ({ url: cases, params }),
        providesTags: [LIST],
      }),
      getCitizenCase: builder.query<CitizenCaseDto, number>({
        query: (id) => `${cases}/${id}`,
        // With 'Jobs': the case shows its job's step, which changes in the job's window.
      providesTags: (_result, _error, id) => [{ type: 'CitizenCases', id }, 'Jobs'],
      }),
      // A CSV file of every matching case, read as text with the server's file name; a refusal stays the server's ProblemDetails.
      exportCitizenCases: builder.query<CitizenCsvFile, CitizenCaseFilter>({
        query: (params) => ({
          url: `${cases}/export`,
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
            return { text, fileName: match?.[1] ?? 'citizen-cases.csv' };
          },
        }),
        transformResponse: (value: unknown) => value as CitizenCsvFile,
        keepUnusedDataFor: 0,
      }),
      createCitizenCase: builder.mutation<CitizenCaseDto, { body: CitizenCaseCreateDto; key: string }>({
        query: ({ body, key }) => ({ url: cases, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
        invalidatesTags: [LIST],
      }),
      changeCitizenCase: builder.mutation<CitizenCaseDto, CitizenChange & { id: number }>({
        query: ({ id, field, body }) => ({ url: `${cases}/${id}/${field}`, method: 'PUT', body }),
        onQueryStarted: ({ id }, api) => keepAnswer(id, api),
      }),
      addCitizenCaseNote: builder.mutation<CitizenCaseDto, { id: number; text: string; key: string }>({
        query: ({ id, text, key }) => ({ url: `${cases}/${id}/notes`, method: 'POST', body: { Text: text }, headers: { 'Idempotency-Key': key } }),
        onQueryStarted: ({ id }, api) => keepAnswer(id, api),
      }),
      assignCitizenCaseJob: builder.mutation<CitizenCaseDto, { id: number; body: CitizenJobDto; key: string }>({
        query: ({ id, body, key }) => ({ url: `${cases}/${id}/job`, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
        extraOptions: { retryCondition: () => false },
        // The lists of Jobs have a new task.
        invalidatesTags: ['Jobs'],
        onQueryStarted: ({ id }, api) => keepAnswer(id, api),
      }),
      // The request body is the file itself. [Idempotent].
      addCitizenCaseFile: builder.mutation<CitizenCaseFileDto, { caseId: number; file: File; key: string }>({
        query: ({ caseId, file, key }) => ({
          url: `${cases}/${caseId}/files`,
          method: 'POST',
          body: new Blob([file], { type: 'application/octet-stream' }),
          headers: { 'X-File-Name': encodeURIComponent(file.name), 'Idempotency-Key': key },
          timeout: FILE_TIMEOUT_MS,
        }),
        extraOptions: { retryCondition: () => false },
        // Also after an error: the file may have arrived although the answer did not.
        invalidatesTags: (_result, _error, arg) => [{ type: 'CitizenCases', id: arg.caseId }],
      }),
      // The file as an object URL that lives as long as something shows it. It has no tag: a stored file never changes.
      getCitizenCaseFile: builder.query<string, { caseId: number; fileId: number }>({
        query: ({ caseId, fileId }) => ({ url: `${cases}/${caseId}/files/${fileId}`, responseHandler: fileUrlOrProblem, timeout: FILE_TIMEOUT_MS }),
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
    };
  },
});

export const {
  useGetCitizenListsQuery,
  useGetCitizenFiguresQuery,
  useGetCitizenCasesQuery,
  useGetCitizenCaseQuery,
  useLazyExportCitizenCasesQuery,
  useCreateCitizenCaseMutation,
  useChangeCitizenCaseMutation,
  useAddCitizenCaseNoteMutation,
  useAssignCitizenCaseJobMutation,
  useAddCitizenCaseFileMutation,
  useGetCitizenCaseFileQuery,
  useLazyGetCitizenCaseFileQuery,
} = citizenCasesApi;
