/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { FieldAppCatalogueDto } from './FieldAppCatalogueDto';
import type { FieldAppMemberDto } from './FieldAppMemberDto';
import type { FieldAppOverrideDto } from './FieldAppOverrideDto';
import type { FieldAppSettingsDto } from './FieldAppSettingsDto';
export type FieldAppSettingsPageDto = {
    Catalogue?: FieldAppCatalogueDto;
    Number?: number;
    SavedByName?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    SavedAt?: number;
    Settings?: FieldAppSettingsDto;
    Overrides?: Array<FieldAppOverrideDto>;
    Members?: Array<FieldAppMemberDto>;
};

