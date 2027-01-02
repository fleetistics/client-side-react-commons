import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { OrgAssignmentCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/OrgAssignmentCreateDto';
import type { OrgAssignmentDto } from '@/client-side.Commons/dataLayer/open-api/models/OrgAssignmentDto';
import type { OrgMemberDto } from '@/client-side.Commons/dataLayer/open-api/models/OrgMemberDto';
import type { OrgPathItemDto } from '@/client-side.Commons/dataLayer/open-api/models/OrgPathItemDto';
import { ORG_LEVEL_TAGS } from '@/client-side.Commons/dataLayer/api/migration/org-structure/orgAccessApi';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

// api-server's OrgAssignmentsController: the role assignments (user, unit, role) of the caller's current company (/api/org/assignments), the caller's main unit path
// (/api/org/me) and the members who can be given a role (/api/org/members). Any member of the company may call; the page itself is shown by the menu rights.
// Errors are ProblemDetails (code in brackets):
//   404 OrgUnitNotFound, AssignmentNotFound; 400 OrgUnitInactive / RoleLevelMismatch (errors.OrgUnitId), UserNotMember (errors.UserId), ValidationFailed (bad ids or role);
//   409 AssignmentExists, LastSystemAdmin (the company's only System Admin row), OrgAssignmentChanged (the data changed while saving: the list reloads).
// Unit endpoints (orgUnitsApi) can also answer 409 HasMembers and HasAdminAssignments (errors.LevelId). 401 is handled by the shared API layer.
const base = APP_CONFIG.BASE_API_URL + 'org/';

const LIST_TAG = { type: 'OrgAssignments', id: 'LIST' } as const;
const ME_TAG = { type: 'OrgMe', id: 'ME' } as const;
const MEMBERS_TAG = { type: 'OrgMembers', id: 'LIST' } as const;

export type OrgAssignment = {
  Id: number; UserId: number; UserDisplayName: string; UserEmail: string | null; OrgUnitId: number; OrgRoleId: number;
  IsAppliedBelow: boolean; IsMain: boolean; IsUserActive: boolean;
};
export type OrgPathItem = { Id: number; Name: string; LevelId: number };
export type OrgMember = { UserId: number; DisplayName: string; Email: string | null };

/** The server always sends the ids, names and flags; UserEmail / Email are absent when null. */
export function toOrgAssignment(dto: OrgAssignmentDto): OrgAssignment {
  return {
    Id: dto.Id ?? 0, UserId: dto.UserId ?? 0, UserDisplayName: dto.UserDisplayName ?? '', UserEmail: dto.UserEmail ?? null, OrgUnitId: dto.OrgUnitId ?? 0,
    OrgRoleId: dto.OrgRoleId ?? 0, IsAppliedBelow: dto.IsAppliedBelow ?? false, IsMain: dto.IsMain ?? false, IsUserActive: dto.IsUserActive ?? true,
  };
}

export const orgAssignmentsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: every assignment of the company with the user's name, e-mail and IsUserActive (false: no longer an active member, the row is kept).
    getOrgAssignments: builder.query<OrgAssignment[], void>({
      query: () => ({ url: base + 'assignments' }),
      transformResponse: (rows: OrgAssignmentDto[]) => rows.map(toOrgAssignment),
      providesTags: [LIST_TAG],
    }),
    // 201: the new row. A repeated request (the shared retry of 5xx) answers 409 AssignmentExists; the list refresh then shows the row.
    createOrgAssignment: builder.mutation<OrgAssignmentDto, OrgAssignmentCreateDto>({
      query: (body) => ({ url: base + 'assignments', method: 'POST', body }),
      invalidatesTags: [...ORG_LEVEL_TAGS],
    }),
    // 204: nothing. A repeated request answers 404 AssignmentNotFound (the row is already gone). The list is also refreshed on an error (stale data).
    deleteOrgAssignment: builder.mutation<void, number>({
      query: (assignmentId) => ({ url: base + `assignments/${assignmentId}`, method: 'DELETE' }),
      invalidatesTags: [...ORG_LEVEL_TAGS],
    }),
    // 200: the units from the root down to the caller's main unit (root first); an empty list when the caller has no main row.
    getMyOrgPath: builder.query<OrgPathItem[], void>({
      query: () => ({ url: base + 'me' }),
      transformResponse: (rows: OrgPathItemDto[]) => rows.map(p => ({ Id: p.Id ?? 0, Name: p.Name ?? '', LevelId: p.LevelId ?? 0 })),
      providesTags: [ME_TAG],
    }),
    // 200: the active members who can be given a role, by display name. Never invalidated here (membership is changed elsewhere): read with refetchOnMountOrArgChange.
    getOrgMembers: builder.query<OrgMember[], void>({
      query: () => ({ url: base + 'members' }),
      transformResponse: (rows: OrgMemberDto[]) => rows.map(m => ({ UserId: m.UserId ?? 0, DisplayName: m.DisplayName ?? '', Email: m.Email ?? null })),
      providesTags: [MEMBERS_TAG],
    }),
  }),
});

export const { useGetOrgAssignmentsQuery, useCreateOrgAssignmentMutation, useDeleteOrgAssignmentMutation, useGetMyOrgPathQuery, useGetOrgMembersQuery } = orgAssignmentsApi;
