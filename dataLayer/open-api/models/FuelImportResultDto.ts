/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { FuelImportGoodDto } from './FuelImportGoodDto';
import type { FuelImportNoteDto } from './FuelImportNoteDto';
export type FuelImportResultDto = {
    Good?: Array<FuelImportGoodDto>;
    Repeated?: Array<FuelImportNoteDto>;
    Bad?: Array<FuelImportNoteDto>;
    Unmatched?: Array<FuelImportNoteDto>;
    Differing?: Array<FuelImportNoteDto>;
    TimeZoneId?: string;
};

