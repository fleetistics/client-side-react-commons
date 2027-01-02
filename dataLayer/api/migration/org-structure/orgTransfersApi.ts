import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { OrgTransferCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/OrgTransferCreateDto';
import type { OrgTransferDto } from '@/client-side.Commons/dataLayer/open-api/models/OrgTransferDto';
import { ORG_LEVEL_TAGS } from '@/client-side.Commons/dataLayer/api/migration/org-structure/orgAccessApi';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

// api-server's OrgTransfersController (/api/org/transfers): transfers (an asset's or a user's branch changes for good) and loans (an asset is lent to another branch until a return date)
// of the caller's current company. Any member of the company may call; the page itself is shown by the menu rights. Routes: GET org/transfers (newest first), POST org/transfers (201),
// POST org/transfers/{id}/return (200, the loan row). Errors are ProblemDetails (code in brackets):
//   404 TransferNotFound (return: no such row in the company);
//   400 AssetNotFound / AssetSold / AssetHasNoBranch (errors.AssetId), UserNotMember / UserHasNoMainUnit (errors.UserId),
//   OrgUnitNotFound / OrgUnitNotBranch / OrgUnitInactive / SameBranch / RoleLevelMismatch (errors.ToOrgUnitId), ValidationFailed (bad kind, item, reason; Until not later than today: errors.Until);
//   409 AssetOnLoan (errors.AssetId: the asset already has an active loan), AssignmentExists (errors.UserId: the user already holds the same role at the target),
//   LoanNotActive (return: not a loan, or already returned), OrgTransferChanged (the data changed while saving: the lists reload).
// 401 is handled by the shared API layer. A retried POST (the shared retry of 5xx) can answer SameBranch or AssetOnLoan although the first one worked: the lists refresh also on an error, so the table shows the row.
const base = APP_CONFIG.BASE_API_URL + 'org/transfers';

const LIST_TAG = { type: 'OrgTransfers', id: 'LIST' } as const;
// What a transfer can change besides the asset: a user's main row (assignments, the header path), the units' delete state and Users column, and the branch columns of Fleet Status / Fuel.
const SPREAD_TAGS = [
  { type: 'OrgAssignments', id: 'LIST' }, { type: 'OrgMe', id: 'ME' }, { type: 'OrgUnits', id: 'LIST' },
  { type: 'FleetDevices', id: 'LIST' }, { type: 'FleetFuel', id: 'LIST' },
] as const;

/** A row of the list. Exactly one of the asset or the user is set. From is absent for an asset that had no branch. A loan is active until ReturnedDate is set. */
export type OrgTransfer = {
  Id: number; KindId: number;
  AssetId: number | null; AssetCode: string | null; UserId: number | null; UserDisplayName: string | null;
  FromOrgUnitId: number | null; FromOrgUnitName: string | null; ToOrgUnitId: number; ToOrgUnitName: string;
  /** Loans only: the return date, yyyy-MM-dd. */
  Until: string | null; Reason: string | null;
  /** Unix seconds, UTC. */
  CreationDate: number; CreatedByUserId: number; CreatedByName: string;
  ReturnedDate: number | null; ReturnedByUserId: number | null; ReturnedByName: string | null;
  /** An active loan whose return date is before today in the company time zone (computed on read, never stored). */
  IsOverdue: boolean;
};

export function toOrgTransfer(dto: OrgTransferDto): OrgTransfer {
  return {
    Id: dto.Id ?? 0, KindId: dto.KindId ?? 0,
    AssetId: dto.AssetId ?? null, AssetCode: dto.AssetCode ?? null, UserId: dto.UserId ?? null, UserDisplayName: dto.UserDisplayName ?? null,
    FromOrgUnitId: dto.FromOrgUnitId ?? null, FromOrgUnitName: dto.FromOrgUnitName ?? null, ToOrgUnitId: dto.ToOrgUnitId ?? 0, ToOrgUnitName: dto.ToOrgUnitName ?? '',
    Until: dto.Until ?? null, Reason: dto.Reason ?? null,
    CreationDate: dto.CreationDate ?? 0, CreatedByUserId: dto.CreatedByUserId ?? 0, CreatedByName: dto.CreatedByName ?? '',
    ReturnedDate: dto.ReturnedDate ?? null, ReturnedByUserId: dto.ReturnedByUserId ?? null, ReturnedByName: dto.ReturnedByName ?? null,
    IsOverdue: dto.IsOverdue ?? false,
  };
}

export const orgTransfersApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: every transfer and loan of the company, newest first, with IsOverdue computed for today in the company time zone.
    getOrgTransfers: builder.query<OrgTransfer[], void>({
      query: () => ({ url: base }),
      transformResponse: (rows: OrgTransferDto[]) => rows.map(toOrgTransfer),
      providesTags: [LIST_TAG],
    }),
    // 201: the new row. An asset transfer moves the asset's branch; a user transfer moves the user's main role row; a loan leaves the asset on its home branch.
    createOrgTransfer: builder.mutation<OrgTransferDto, OrgTransferCreateDto>({
      query: (body) => ({ url: base, method: 'POST', body }),
      // Callback form: also runs on an error (a retry may have written the row).
      invalidatesTags: (_result, _error, arg) => [...ORG_LEVEL_TAGS, ...(arg.AssetId ? [{ type: 'Assets' as const, id: arg.AssetId }] : []), ...SPREAD_TAGS],
    }),
    // 200: the loan row with ReturnedDate set. Only the loan row is written (the asset never left its branch): the assets and the transfer list refresh, nothing else.
    returnOrgTransfer: builder.mutation<OrgTransferDto, number>({
      query: (transferId) => ({ url: `${base}/${transferId}/return`, method: 'POST' }),
      invalidatesTags: (result) => [...ORG_LEVEL_TAGS, ...(result?.AssetId ? [{ type: 'Assets' as const, id: result.AssetId }] : [])],
    }),
  }),
});

export const { useGetOrgTransfersQuery, useCreateOrgTransferMutation, useReturnOrgTransferMutation } = orgTransfersApi;
