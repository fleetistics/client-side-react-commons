/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { MapIconImportIssueDto } from './MapIconImportIssueDto';
export type ImportMapIconsResponseData = {
    DryRun?: boolean;
    IconsInPack?: number;
    Created?: Array<string>;
    Replaced?: Array<string>;
    Unchanged?: number;
    Rejected?: Array<MapIconImportIssueDto>;
    Warnings?: Array<MapIconImportIssueDto>;
    Ignored?: Array<string>;
    IgnoredCount?: number;
};

