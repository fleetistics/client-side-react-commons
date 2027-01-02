import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { MapIconConfig } from '@/client-side.Commons/dataLayer/model/map-icons/map-icon-config';
import type { MapIconAssignmentDto } from '@/client-side.Commons/dataLayer/open-api/models/MapIconAssignmentDto';
import type { MapIconAssignmentSetRequest } from '@/client-side.Commons/dataLayer/open-api/models/MapIconAssignmentSetRequest';
import type { MapIconResetResponseData } from '@/client-side.Commons/dataLayer/open-api/models/MapIconResetResponseData';
import type { MapIconChoiceListDto } from '@/client-side.Commons/dataLayer/open-api/models/MapIconChoiceListDto';
import type { MapIconCatalogDto } from '@/client-side.Commons/dataLayer/open-api/models/MapIconCatalogDto';
import type { MapIconChangeLogPageDto } from '@/client-side.Commons/dataLayer/open-api/models/MapIconChangeLogPageDto';
import type { ImportMapIconsResponseData } from '@/client-side.Commons/dataLayer/open-api/models/ImportMapIconsResponseData';
import type { MapIconDto } from '@/client-side.Commons/dataLayer/open-api/models/MapIconDto';
import type { MapIconListDto } from '@/client-side.Commons/dataLayer/open-api/models/MapIconListDto';
import type { MapIconPatchDto } from '@/client-side.Commons/dataLayer/open-api/models/MapIconPatchDto';

// Mirrors api-server's map icons (server-side-base-api-server/companyMapIcons_spec.md). Types are generated from the OpenAPI.
// Errors are ProblemDetails { code, detail } (and `errors` per field for a 400): 403 NotAllowed, 404 MapIconAssignmentNotFound,
// 400 Invalid, 409 MapIconChanged. Dates are Unix seconds.
//
//   GET    /api/company/map-icons/config              any Active user of the company: the company's rows and the platform's, with the files in use
//   GET    /api/map-icons/assignments?scope=          `platform` (portal owner) or `company` (the caller's own company)
//   PUT    /api/map-icons/assignments                 set the icon and colour of a slot (create or change); 200 with the row
//   DELETE /api/map-icons/assignments/{id}            for a company: "reset to default" (204)
//   POST   /api/map-icons/assignments/reset-company   every row of the caller's company at once; 200 with how many there were
//   GET    /api/map-icons/catalog                     colours, categories, kinds and states (stable)
//   GET    /api/map-icons?includeHidden=              the library (any signed-in user)
//   GET    /api/map-icons/choices                     active icons and their files, for a company's pickers (403 without the company right)
//   GET    /api/map-icons/change-log?skip=&take=&iconId=   the portal owner sees all, a company member only their company's entries
//
// Library writes, all for the portal owner only (any other caller gets 403 NotAllowed):
//   POST   /api/map-icons                                 a new icon from four SVGs: multipart (Name, CategoryId, Tags?, FileBlue, FileOrange, FileRed, FileBlack); 201
//   PATCH  /api/map-icons/{iconId}                        name, category, tags, status (1 Active, 2 Hidden): JSON, only the fields present; 409 NameTaken (field Name)
//   PUT    /api/map-icons/{iconId}/files/{colorKey}       replace one colour's SVG: multipart (File); 400 with `errors.File` when the sanitizer refuses it
//   POST   /api/map-icons/{iconId}/files/reset            reset to library: every replaced colour goes back to the file the library brought in (no body);
//                                                         200 with the icon (also when nothing was replaced), 409 MapIconChanged when an original file is gone
// The multipart bodies are `FormData` built by pages-components/map-icons-admin/library-edit.ts (the generator makes no model for a form).
//   GET    /api/map-icons/{iconId}/files/{colorKey}/download   the stored (cleaned) SVG of one colour as text; needs the login, so a plain link cannot fetch it
//   POST   /api/map-icons/import                          an icon pack zip (multipart: File, DryRun); with DryRun nothing changes and the report says what would;
//                                                         400 MapIconPackRefused, 503 MapIconStorageUnavailable. Slow (about 1,200 SVGs are cleaned): see IMPORT_TIMEOUT_MS.
//
// The config answers with `ETag` and `Cache-Control: private, no-cache`: the browser revalidates by itself, so a 304 is invisible
// here. Nothing polls it: the map refetches it only when `IconConfigVersion` of the company map context differs from the
// `ConfigVersion` it holds.
const root = APP_CONFIG.BASE_API_URL + 'map-icons';
const config = APP_CONFIG.BASE_API_URL + 'company/map-icons/config';

const CONFIG_TAG = { type: 'MapIcons', id: 'CONFIG' } as const;
const ASSIGNMENTS_TAG = { type: 'MapIcons', id: 'ASSIGNMENTS' } as const;
const CATALOG_TAG = { type: 'MapIcons', id: 'CATALOG' } as const;
const LIBRARY_TAG = { type: 'MapIcons', id: 'LIBRARY' } as const;
const CHANGE_LOG_TAG = { type: 'MapIcons', id: 'CHANGE_LOG' } as const;

export type MapIconAssignmentScope = 'platform' | 'company';

/**
 * How long the import may take. The shared base query gives up after 10 s and retries a request that failed for no answer, which would
 * cut a 23 MB upload (and the server cleaning 1,184 SVGs) short and send it again. The import is the one call with its own limit and
 * no retry: a failure with no answer is shown as "may have finished" instead (see `importOutcomeUnknown`).
 */
export const IMPORT_TIMEOUT_MS = 10 * 60 * 1000;

export const mapIconsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // What the map draws with. A change of the company's rows or the platform's makes the cached answer stale.
    getMapIconConfig: builder.query<MapIconConfig, void>({
      query: () => config,
      providesTags: [CONFIG_TAG],
    }),

    getMapIconAssignments: builder.query<MapIconAssignmentDto[], MapIconAssignmentScope>({
      query: (scope) => ({ url: `${root}/assignments`, params: { scope } }),
      providesTags: [ASSIGNMENTS_TAG],
    }),

    // 200 for a new and for a changed row. Choosing what the slot already has changes nothing.
    setMapIconAssignment: builder.mutation<MapIconAssignmentDto, MapIconAssignmentSetRequest>({
      query: (body) => ({ url: `${root}/assignments`, method: 'PUT', body }),
      invalidatesTags: [ASSIGNMENTS_TAG, CONFIG_TAG, CHANGE_LOG_TAG],
    }),

    // Every changed icon of the caller's company goes back to the default; returns how many there were.
    resetCompanyMapIconAssignments: builder.mutation<MapIconResetResponseData, void>({
      query: () => ({ url: `${root}/assignments/reset-company`, method: 'POST' }),
      invalidatesTags: [ASSIGNMENTS_TAG, CONFIG_TAG, CHANGE_LOG_TAG],
    }),

    // 204. A company's own row only; a platform row needs the portal owner; another company's row is 404.
    deleteMapIconAssignment: builder.mutation<void, number>({
      query: (assignmentId) => ({ url: `${root}/assignments/${assignmentId}`, method: 'DELETE' }),
      invalidatesTags: [ASSIGNMENTS_TAG, CONFIG_TAG, CHANGE_LOG_TAG],
    }),

    // Stable: never invalidated.
    getMapIconCatalog: builder.query<MapIconCatalogDto, void>({
      query: () => `${root}/catalog`,
      providesTags: [CATALOG_TAG],
    }),

    // The whole library (296 icons, no files): names, categories, tags and the four colour files of each.
    getMapIcons: builder.query<MapIconListDto, { includeHidden?: boolean } | void>({
      query: (args) => ({ url: root, params: args?.includeHidden ? { includeHidden: true } : undefined }),
      providesTags: [LIBRARY_TAG],
    }),

    // The icons a company may choose from (an asset's own icon, the company's Map Icons page): active ones only, with their files.
    getMapIconChoices: builder.query<MapIconChoiceListDto, void>({
      query: () => ({ url: `${root}/choices` }),
      providesTags: [LIBRARY_TAG],
    }),

    // The owner adds an icon. Nothing that is drawn changes (a new icon is not assigned yet), so only the library is stale.
    createMapIcon: builder.mutation<MapIconDto, FormData>({
      query: (body) => ({ url: root, method: 'POST', body }),
      invalidatesTags: [LIBRARY_TAG, CHANGE_LOG_TAG],
    }),

    // A rename also changes the icon name shown on the assignments that use it; hiding or renaming does not change what is drawn.
    patchMapIcon: builder.mutation<MapIconDto, { iconId: number; body: MapIconPatchDto }>({
      query: ({ iconId, body }) => ({ url: `${root}/${iconId}`, method: 'PATCH', body }),
      invalidatesTags: [LIBRARY_TAG, ASSIGNMENTS_TAG, CHANGE_LOG_TAG],
    }),

    // The file of one colour is replaced: every assignment that draws it has a new file URL, so the configuration is stale too.
    replaceMapIconFile: builder.mutation<MapIconDto, { iconId: number; colorKey: string; body: FormData }>({
      query: ({ iconId, colorKey, body }) => ({ url: `${root}/${iconId}/files/${colorKey}`, method: 'PUT', body }),
      invalidatesTags: [LIBRARY_TAG, ASSIGNMENTS_TAG, CONFIG_TAG, CHANGE_LOG_TAG],
    }),

    // Reset to library: the replaced colours get the library's files again, so (as for a replacement) the assignments' file URLs and the configuration are stale too.
    resetMapIconFiles: builder.mutation<MapIconDto, number>({
      query: (iconId) => ({ url: `${root}/${iconId}/files/reset`, method: 'POST' }),
      invalidatesTags: [LIBRARY_TAG, ASSIGNMENTS_TAG, CONFIG_TAG, CHANGE_LOG_TAG],
    }),

    // The cleaned SVG of one colour, as text (an SVG is text, so nothing non-serializable goes into the store). A mutation, not a query: it is
    // asked for once, on a click, and kept nowhere. A refusal (403 not the owner, 404 no such file) comes back as the usual ProblemDetails.
    downloadMapIconFile: builder.mutation<string, { iconId: number; colorKey: string }>({
      query: ({ iconId, colorKey }) => ({
        url: `${root}/${iconId}/files/${colorKey}/download`,
        responseHandler: async (response: Response) => (response.ok ? await response.text() : await response.json().catch(() => undefined)),
      }),
    }),

    // A check (DryRun) changes nothing, so it makes nothing stale. A real import can add icons and replace files, so everything is.
    importMapIconPack: builder.mutation<ImportMapIconsResponseData, FormData>({
      query: (body) => ({ url: `${root}/import`, method: 'POST', body, timeout: IMPORT_TIMEOUT_MS }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: (result) => (result?.DryRun ? [] : [LIBRARY_TAG, ASSIGNMENTS_TAG, CONFIG_TAG, CHANGE_LOG_TAG]),
    }),

    getMapIconChangeLog: builder.query<MapIconChangeLogPageDto, { skip?: number; take?: number; iconId?: number } | void>({
      query: (args) => ({ url: `${root}/change-log`, params: args ?? undefined }),
      providesTags: [CHANGE_LOG_TAG],
    }),
  }),
});

/**
 * One load of the icon configuration for `MapIconConfigService`: always asks the server (the browser may answer a 304 from its
 * own cache), never keeps a subscription. Throws the RTK error object on failure (read it with getErrorStatus from core/apiError).
 */
export async function fetchMapIconConfig(dispatch: (action: any) => any): Promise<MapIconConfig> {
  return await dispatch(mapIconsApi.endpoints.getMapIconConfig.initiate(undefined, { subscribe: false, forceRefetch: true })).unwrap();
}

/** Marks everything the library touches as stale, so the screens load it again. For an import whose outcome is not known (no answer came). */
export function refreshMapIconData(dispatch: (action: any) => any): void {
  dispatch(mapIconsApi.util.invalidateTags([LIBRARY_TAG, ASSIGNMENTS_TAG, CONFIG_TAG, CHANGE_LOG_TAG]));
}

export const {
  useGetMapIconConfigQuery,
  useGetMapIconAssignmentsQuery,
  useSetMapIconAssignmentMutation,
  useDeleteMapIconAssignmentMutation,
  useResetCompanyMapIconAssignmentsMutation,
  useGetMapIconCatalogQuery,
  useGetMapIconsQuery,
  useGetMapIconChoicesQuery,
  useCreateMapIconMutation,
  usePatchMapIconMutation,
  useReplaceMapIconFileMutation,
  useResetMapIconFilesMutation,
  useDownloadMapIconFileMutation,
  useImportMapIconPackMutation,
  useGetMapIconChangeLogQuery,
} = mapIconsApi;
