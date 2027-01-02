import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { AccessoryCatalogDto } from '@/client-side.Commons/dataLayer/open-api/models/AccessoryCatalogDto';
import type { AssetCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/AssetCreateDto';
import type { AssetDto } from '@/client-side.Commons/dataLayer/open-api/models/AssetDto';
import type { AssetImportResultDto } from '@/client-side.Commons/dataLayer/open-api/models/AssetImportResultDto';
import type { AssetImportRowDto } from '@/client-side.Commons/dataLayer/open-api/models/AssetImportRowDto';
import type { AssetListDto } from '@/client-side.Commons/dataLayer/open-api/models/AssetListDto';
import type { AssetPatchDto } from '@/client-side.Commons/dataLayer/open-api/models/AssetPatchDto';
import type { AssetWarrantyReportDto } from '@/client-side.Commons/dataLayer/open-api/models/AssetWarrantyReportDto';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

// api-server's AssetsController (/api/assets) and AssetAccessoriesController (/api/assets/accessories): the asset registry (Fleet > Administration) of the caller's company.
// Any member of the company may call; the page itself is shown by the menu rights. There is no delete: an asset leaves through the status Sold. Errors are ProblemDetails (code in brackets):
//   404 AssetNotFound; 400 ValidationFailed (fields in errors), GpsDeviceNotFound (errors.GpsDeviceId), OrgUnitNotFound / OrgUnitNotBranch / OrgUnitInactive (errors.OrgUnitId),
//   UserNotMember (errors.DriverUserId); 409 AssetCodeTaken (errors.AssetCode), GpsDeviceTaken (errors.GpsDeviceId), AssetChanged (someone else changed the asset: reload it),
//   AccessoryCatalogChanged (a concurrent save of the catalog: reload it),
//   AssetOnLoan (errors.OrgUnitId: a branch change of an asset that is on loan; return the loan first. Transfers and loans are made through orgTransfersApi).
// Warranties travel inside the asset (POST / PATCH: the full list; omitted = unchanged, [] = remove all). 400 ValidationFailed keys them errors['Warranties[i].Field'] (a problem of the list: 'Warranties');
//   400 WarrantyNotFound (errors['Warranties[i].Id']: not one of this asset's warranties, and any id on create). AssetChanged also covers a concurrent edit of the same warranty.
// GET assets/warranty-report is the data of Fleet > Reports > Asset Warranty Status.
// 401 is handled by the shared API layer. Measures are stored in metres, seconds, litres, kg, mm, kPa (the form converts); nulls are absent in responses.
const base = APP_CONFIG.BASE_API_URL + 'assets';

const LIST_TAG = { type: 'Assets', id: 'LIST' } as const;
// The warranty report and the warranty parts of the asset follow every asset save.
const REPORT_TAG = { type: 'Assets', id: 'REPORT' } as const;
const CATALOG_TAG = { type: 'AssetAccessories', id: 'CATALOG' } as const;
// The asset columns of Fleet Status / Fuel, the device picker and the unit's HasAssets flag follow every asset write.
const FLEET_TAGS = [{ type: 'FleetDevices', id: 'LIST' }, { type: 'FleetFuel', id: 'LIST' }, { type: 'OrgUnits', id: 'LIST' }] as const;
const GROUPS_TAG = { type: 'FleetGroups', id: 'LIST' } as const;

export type { AssetImportResultDto, AssetImportRowDto };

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

const PHOTO_TIMEOUT_MS = 5 * 60 * 1000;

/** A row of the inventory list: what the server always sends is non-null, the optional links are null when absent. */
export type AssetRow = {
  Id: number; AssetCode: string; AssetTypeId: number; StatusId: number; OwnershipId: number;
  Year: number | null; Make: string | null; Model: string | null; BodyType: string | null; Vin: string | null; AcquisitionCost: number | null;
  OrgUnitId: number | null; OrgUnitName: string | null;
  /** The fleet group; an asset is in at most one. */
  FleetGroupId: number | null; FleetGroupName: string | null;
  GpsDeviceId: number | null; GpsDeviceName: string | null; GpsDeviceSerial: string | null;
  DriverUserId: number | null; DriverName: string | null; DriverIsActive: boolean;
  /** The branch the asset is on loan to and the return date (yyyy-MM-dd) while a loan is active; null otherwise. */
  OnLoanToName: string | null; OnLoanUntil: string | null;
  /** How many warranties the asset has, and the worst-first summary of their statuses (null when none). */
  WarrantyCount: number; WarrantyStatusId: number | null;
  /** Stored facts about what the asset costs each month. */
  MonthlyPayment: number | null; MonthlyLeasePayment: number | null;
  /** 1 Operational, 2 Out of Service, 3 End of Life; null when not set. */
  StateId: number | null;
  /** Changes with the photo; null when the asset has none. */
  PhotoKey: string | null;
};

export function toAssetRow(dto: AssetListDto): AssetRow {
  return {
    Id: dto.Id ?? 0, AssetCode: dto.AssetCode ?? '', AssetTypeId: dto.AssetTypeId ?? 0, StatusId: dto.StatusId ?? 0, OwnershipId: dto.OwnershipId ?? 0,
    Year: dto.Year ?? null, Make: dto.Make ?? null, Model: dto.Model ?? null, BodyType: dto.BodyType ?? null, Vin: dto.Vin ?? null, AcquisitionCost: dto.AcquisitionCost ?? null,
    OrgUnitId: dto.OrgUnitId ?? null, OrgUnitName: dto.OrgUnitName ?? null,
    FleetGroupId: dto.FleetGroupId ?? null, FleetGroupName: dto.FleetGroupName ?? null,
    GpsDeviceId: dto.GpsDeviceId ?? null, GpsDeviceName: dto.GpsDeviceName ?? null, GpsDeviceSerial: dto.GpsDeviceSerial ?? null,
    DriverUserId: dto.DriverUserId ?? null, DriverName: dto.DriverName ?? null, DriverIsActive: dto.DriverIsActive ?? false,
    OnLoanToName: dto.OnLoanToName ?? null, OnLoanUntil: dto.OnLoanUntil ?? null,
    WarrantyCount: dto.WarrantyCount ?? 0, WarrantyStatusId: dto.WarrantyStatusId ?? null,
    MonthlyPayment: dto.MonthlyPayment ?? null, MonthlyLeasePayment: dto.MonthlyLeasePayment ?? null, StateId: dto.StateId ?? null, PhotoKey: dto.PhotoKey ?? null,
  };
}

export const assetsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: every asset of the company (Sold included), newest first.
    getAssets: builder.query<AssetRow[], void>({
      query: () => ({ url: base }),
      transformResponse: (rows: AssetListDto[]) => rows.map(toAssetRow),
      providesTags: [LIST_TAG],
    }),
    // 200: the full record with its accessories; 404 AssetNotFound.
    getAsset: builder.query<AssetDto, number>({
      query: (assetId) => ({ url: `${base}/${assetId}` }),
      providesTags: (_result, _error, assetId) => [{ type: 'Assets', id: assetId }],
    }),
    // 201: the new asset. A repeated request (the shared retry of 5xx) answers 409 AssetCodeTaken; the list refresh then shows the asset.
    createAsset: builder.mutation<AssetDto, AssetCreateDto>({
      query: (body) => ({ url: base, method: 'POST', body }),
      invalidatesTags: [LIST_TAG, REPORT_TAG, GROUPS_TAG, ...FLEET_TAGS],
    }),
    // 200: how many were added and why the other lines were not. [Idempotent]: one key per file, resent until the server has answered for it.
    // 409 AssetChanged: nothing was saved, try again.
    importAssets: builder.mutation<AssetImportResultDto, { rows: AssetImportRowDto[]; key: string }>({
      query: ({ rows, key }) => ({ url: `${base}/import`, method: 'POST', body: { Rows: rows }, headers: { 'Idempotency-Key': key }, timeout: 60 * 1000 }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: [LIST_TAG, REPORT_TAG, GROUPS_TAG, ...FLEET_TAGS],
    }),
    // 200: the asset with its new state. Only the fields in the patch change (null clears an optional field).
    patchAsset: builder.mutation<AssetDto, { assetId: number; patch: AssetPatchDto }>({
      query: ({ assetId, patch }) => ({ url: `${base}/${assetId}`, method: 'PATCH', body: patch }),
      // Also on an error (AssetChanged): the record and the list may be stale.
      invalidatesTags: (_result, _error, { assetId }) => [LIST_TAG, REPORT_TAG, { type: 'Assets', id: assetId }, GROUPS_TAG, ...FLEET_TAGS],
    }),
    // The photo as an object URL that lives as long as something shows it; `key` is the asset's PhotoKey, so a new photo is read again. 404 PhotoNotFound.
    getAssetPhoto: builder.query<string, { assetId: number; key: string }>({
      query: ({ assetId, key }) => ({ url: `${base}/${assetId}/photo`, params: { v: key }, responseHandler: fileUrlOrProblem, timeout: PHOTO_TIMEOUT_MS }),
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
    // 204. The request body is the picture itself and replaces the one there is. 400 FileRejected, 503 FileStorageUnavailable.
    setAssetPhoto: builder.mutation<void, { assetId: number; file: File }>({
      // The type goes with the body: the shared base query drops a Content-Type header for a body that is not JSON.
      query: ({ assetId, file }) => ({ url: `${base}/${assetId}/photo`, method: 'PUT', body: new Blob([file], { type: 'application/octet-stream' }), timeout: PHOTO_TIMEOUT_MS }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: (_result, _error, { assetId }) => [LIST_TAG, { type: 'Assets', id: assetId }],
    }),
    // 204.
    removeAssetPhoto: builder.mutation<void, number>({
      query: (assetId) => ({ url: `${base}/${assetId}/photo`, method: 'DELETE' }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: (_result, _error, assetId) => [LIST_TAG, { type: 'Assets', id: assetId }],
    }),
    // 200: the company's non-Sold assets, one row per warranty plus one 'No coverage' row per asset without any, with the evaluated status and the asset's current meters; Today is the company date.
    getAssetWarrantyReport: builder.query<AssetWarrantyReportDto, { orgUnitId?: number }>({
      query: ({ orgUnitId }) => ({ url: `${base}/warranty-report`, params: orgUnitId ? { orgUnitId } : {} }),
      // Also the list tag: a transfer or loan (orgTransfersApi) moves an asset to another branch and invalidates only the list.
      providesTags: [REPORT_TAG, LIST_TAG],
    }),
    // 200: the company's catalog, or the defaults until it has saved its own (nothing is written).
    getAssetAccessories: builder.query<AccessoryCatalogDto, void>({
      query: () => ({ url: `${base}/accessories` }),
      providesTags: [CATALOG_TAG],
    }),
    // 200: the new catalog (names cleaned); a full replace. An empty list stays empty. 409 AccessoryCatalogChanged.
    putAssetAccessories: builder.mutation<AccessoryCatalogDto, string[]>({
      query: (names) => ({ url: `${base}/accessories`, method: 'PUT', body: { Names: names } }),
      invalidatesTags: [CATALOG_TAG],
    }),
  }),
});

export const { useGetAssetsQuery, useGetAssetQuery, useGetAssetWarrantyReportQuery, useCreateAssetMutation, useImportAssetsMutation, usePatchAssetMutation, useGetAssetAccessoriesQuery, usePutAssetAccessoriesMutation, useGetAssetPhotoQuery, useSetAssetPhotoMutation, useRemoveAssetPhotoMutation } = assetsApi;
