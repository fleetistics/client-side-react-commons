import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { OrgUnitCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/OrgUnitCreateDto';
import type { OrgUnitDraftDto } from '@/client-side.Commons/dataLayer/open-api/models/OrgUnitDraftDto';
import type { OrgUnitDto } from '@/client-side.Commons/dataLayer/open-api/models/OrgUnitDto';
import type { OrgUnitPatchDto } from '@/client-side.Commons/dataLayer/open-api/models/OrgUnitPatchDto';
import { ORG_LEVEL_TAGS } from '@/client-side.Commons/dataLayer/api/migration/org-structure/orgAccessApi';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

// api-server's OrgUnitsController (/api/org/units): the organization tree of the caller's current company, as flat rows (the page builds the tree).
// Any member of the company may call; the page itself is shown by the menu rights. Errors are ProblemDetails (code in brackets):
//   404 OrgUnitNotFound; 400 RootLocked, ParentRequired / ParentNotFound / ParentLevelTooLow / ParentInactive / ParentIsDescendant (errors.ParentId),
//   ChildLevelTooHigh (errors.LevelId), ValidationFailed (names, codes or locations too long, bad level);
//   409 RootExists, HasChildren, HasMembers (the unit has role assignments), HasAssets (the unit holds assets), HasTransfers (the unit is named in a transfer or loan: history is kept), AssetsNeedBranch (errors.LevelId: a unit that holds assets stays a Branch), HasAdminAssignments (errors.LevelId: an admin role keeps the unit's level), NameTaken (errors.Name),
//   CodeTaken (errors.Code), OrgUnitChanged (someone else changed the unit: the list reloads).
// 401 is handled by the shared API layer.
const base = APP_CONFIG.BASE_API_URL + 'org/units';

const LIST_TAG = { type: 'OrgUnits', id: 'LIST' } as const;

export type OrgUnit = { Id: number; ParentId: number | null; LevelId: number; Name: string; Code: string | null; Location: string | null; Street: string | null; City: string | null; State: string | null; Zip: string | null; IsActive: boolean; HasAssets: boolean; HasTransfers: boolean; Version: string; AssetCount: number; IsPathOnly: boolean };
export type { OrgUnitDraftDto };

/** The server always sends Id, LevelId, Name, IsActive, HasAssets and HasTransfers; ParentId, Code and Location are absent when null. */
export function toOrgUnit(dto: OrgUnitDto): OrgUnit {
  return { Id: dto.Id ?? 0, ParentId: dto.ParentId ?? null, LevelId: dto.LevelId ?? 0, Name: dto.Name ?? '', Code: dto.Code ?? null, Location: dto.Location ?? null, Street: dto.Street ?? null, City: dto.City ?? null, State: dto.State ?? null, Zip: dto.Zip ?? null, IsActive: dto.IsActive ?? true, HasAssets: dto.HasAssets ?? false, HasTransfers: dto.HasTransfers ?? false, Version: dto.Version ?? '', AssetCount: dto.AssetCount ?? 0, IsPathOnly: dto.IsPathOnly ?? false };
}

export const orgUnitsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: every unit of the company, active and inactive, ordered by id.
    getOrgUnits: builder.query<OrgUnit[], void>({
      query: () => ({ url: base }),
      transformResponse: (rows: OrgUnitDto[]) => rows.map(toOrgUnit),
      providesTags: [LIST_TAG],
    }),
    // 200: the whole tree after the draft. All or nothing: a refusal names the level in its detail and carries its id or temporary key in errors.Level;
    // 409 OrgUnitChanged when someone else changed a level meanwhile. Not retried: a repeat of a saved draft would be refused.
    saveOrgDraft: builder.mutation<OrgUnitDto[], OrgUnitDraftDto>({
      query: (body) => ({ url: `${base}/draft`, method: 'POST', body }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: () => [...ORG_LEVEL_TAGS],
    }),
    // 201: the new unit. A repeated request (the shared retry of 5xx) answers 409 NameTaken or RootExists; the list refresh then shows the unit.
    createOrgUnit: builder.mutation<OrgUnitDto, OrgUnitCreateDto>({
      query: (body) => ({ url: base, method: 'POST', body }),
      invalidatesTags: [LIST_TAG],
    }),
    // 200: the unit with its new state. Only the fields in the patch change.
    patchOrgUnit: builder.mutation<OrgUnitDto, { unitId: number; patch: OrgUnitPatchDto }>({
      query: ({ unitId, patch }) => ({ url: `${base}/${unitId}`, method: 'PATCH', body: patch }),
      // OrgMe: renaming or moving a unit changes the header path of the people whose main unit is on it.
      invalidatesTags: [...ORG_LEVEL_TAGS],
    }),
    // 204: nothing. A repeated request answers 404 OrgUnitNotFound (the unit is already gone).
    deleteOrgUnit: builder.mutation<void, number>({
      query: (unitId) => ({ url: `${base}/${unitId}`, method: 'DELETE' }),
      // Also on an error (HasMembers): the assignments list may be stale.
      invalidatesTags: () => [...ORG_LEVEL_TAGS],
    }),
  }),
});

export const { useSaveOrgDraftMutation, useGetOrgUnitsQuery, useCreateOrgUnitMutation, usePatchOrgUnitMutation, useDeleteOrgUnitMutation } = orgUnitsApi;
