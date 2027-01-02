import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { OrgAccessDto } from '@/client-side.Commons/dataLayer/open-api/models/OrgAccessDto';
import type { OrgLimitPreviewDto } from '@/client-side.Commons/dataLayer/open-api/models/OrgLimitPreviewDto';
import type { OrgLimitSaveDto } from '@/client-side.Commons/dataLayer/open-api/models/OrgLimitSaveDto';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

// api-server's OrgLimitController: what the caller may do with the organization, and the switch "Limit people to their level" of the caller's company.
// Errors are ProblemDetails (code in brackets): 403 OrgChangeNotAllowed; 409 OrgLimitNumbersChanged (people or assets changed since the preview).
const base = APP_CONFIG.BASE_API_URL + 'org';

/**
 * Everything whose answers follow a person's organization level. A change of the switch, of the structure or of who is placed where makes the
 * changer's own cached answers wrong.
 */
export const ORG_LEVEL_TAGS = ['OrgUnits', 'OrgAssignments', 'OrgMe', 'OrgMembers', 'OrgTransfers', 'Assets', 'AssetAccessories', 'FleetDevices', 'FleetFuel',
  'FleetGroups', 'Geofences', 'WorkOrders', 'ServiceSchedules', 'Incidents', 'Expenses', 'FuelTransactions', 'Technicians', 'FieldApp', 'Rideshare', 'RoadsideEvents',
  'Stock', 'StockFiles', 'Checkouts', 'Assemblies', 'VendorOrders', 'MediaViewer', 'Kiosk', 'TimeOff', 'Training', 'ScheduledReports', 'AiAgent'] as const;

export type OrgAccess = { CanChange: boolean; LimitToLevel: boolean; IsLimited: boolean; NoLevelCount?: number };
export type OrgLimitPreview = Required<OrgLimitPreviewDto>;

const toAccess = (dto: OrgAccessDto): OrgAccess => ({
  CanChange: dto.CanChange ?? false, LimitToLevel: dto.LimitToLevel ?? false, IsLimited: dto.IsLimited ?? false, NoLevelCount: dto.NoLevelCount ?? undefined,
});

export const orgAccessApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getOrgAccess: builder.query<OrgAccess, void>({
      query: () => ({ url: `${base}/access` }),
      transformResponse: toAccess,
      providesTags: [{ type: 'OrgMe', id: 'ACCESS' }],
    }),
    // What turning the switch on changes; noLevel lists the people without a level instead of those who would see less.
    getOrgLimitPreview: builder.query<OrgLimitPreview, { noLevel: boolean; page: number }>({
      query: ({ noLevel, page }) => ({ url: `${base}/limit/preview`, params: { noLevel, page } }),
      transformResponse: (dto: OrgLimitPreviewDto) => ({
        LimitedCount: dto.LimitedCount ?? 0, NoLevelCount: dto.NoLevelCount ?? 0, NoPlaceCount: dto.NoPlaceCount ?? 0, People: dto.People ?? [],
        Total: dto.Total ?? 0, PageSize: dto.PageSize ?? 25,
      }),
      providesTags: [{ type: 'OrgMe', id: 'ACCESS' }],
      keepUnusedDataFor: 0,
    }),
    // Not retried: the answer to a repeat could differ from what the person confirmed.
    saveOrgLimit: builder.mutation<OrgAccessDto, OrgLimitSaveDto>({
      query: (body) => ({ url: `${base}/limit`, method: 'PUT', body }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: () => [...ORG_LEVEL_TAGS],
    }),
  }),
});

export const { useGetOrgAccessQuery, useGetOrgLimitPreviewQuery, useSaveOrgLimitMutation } = orgAccessApi;
