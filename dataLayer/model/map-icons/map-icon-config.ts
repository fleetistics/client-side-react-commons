// Wire types of GET /api/company/map-icons/config (server spec: server-side-base-api-server/companyMapIcons_spec.md section 6.1).
//
// Derived from the generated OpenAPI models (`dataLayer/open-api`): the field names come from the schema, so a server-side
// rename fails the typecheck. The schema marks every property optional, so `Concrete<>` narrows back the ones the server
// always sends (see core/apiTypes.ts).
import type {
  MapIconConfigCategoryDto as GeneratedCategory,
  MapIconConfigDto as GeneratedConfig,
  MapIconConfigRowDto as GeneratedRow,
} from '@/client-side.Commons/dataLayer/open-api';
import type { Concrete } from '@/client-side.Commons/dataLayer/core/apiTypes';

/** Who a row belongs to: the caller's own company, or the platform (the defaults every company starts from). */
export const MapIconScope = {
  Company: 'company',
  Platform: 'platform',
} as const;

/** How the map draws the icons of a category: the size in pixels and where on the icon the map position is (0 to 1 from the left and from the top). */
export type MapIconConfigCategory = Omit<GeneratedCategory, 'Key' | 'IconSize' | 'AnchorX' | 'AnchorY'> &
  Concrete<GeneratedCategory, 'Key' | 'IconSize' | 'AnchorX' | 'AnchorY'>;

/**
 * One assignment row of the caller's effective configuration. `Kind` and `State` are absent for "any kind" and "any state".
 * `FileUrl` is an absolute URL of the cleaned SVG; it contains the content hash, so a replaced file has a new URL.
 */
export type MapIconConfigRow = Omit<GeneratedRow, 'Scope' | 'Category' | 'IconId' | 'ColorKey' | 'FileUrl' | 'FileVersion'> &
  Concrete<GeneratedRow, 'Scope' | 'Category' | 'IconId' | 'ColorKey' | 'FileUrl' | 'FileVersion'>;

/**
 * The company's rows and all platform rows, with only the files they use. The server does no resolution: the client runs
 * the chain of `services/map-icons/map-icon-resolver.ts`. `ConfigVersion` is `"{platform}.{company}"` (also the ETag) and is
 * compared with `IconConfigVersion` of the company map context to know when to fetch again.
 */
export type MapIconConfig = Omit<GeneratedConfig, 'ConfigVersion' | 'Categories' | 'Rows'> &
  Concrete<GeneratedConfig, 'ConfigVersion'> & {
    Categories: MapIconConfigCategory[];
    Rows: MapIconConfigRow[];
  };
