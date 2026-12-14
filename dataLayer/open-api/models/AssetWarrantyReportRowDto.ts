/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { WarrantyEvaluationDto } from './WarrantyEvaluationDto';
export type AssetWarrantyReportRowDto = {
    AssetId?: number;
    AssetCode?: string;
    AssetTypeId?: number;
    Year?: number;
    Make?: string;
    Model?: string;
    OrgUnitId?: number;
    OrgUnitName?: string;
    OdometerMeters?: number;
    OdometerSourceId?: number;
    OdometerDate?: string;
    EngineSeconds?: number;
    EngineSourceId?: number;
    EngineDate?: string;
    WarrantyId?: number;
    WarrantyTypeId?: number;
    Provider?: string;
    PolicyNumber?: string;
    StartDate?: string;
    ExpiryDate?: string;
    ExpiryMeters?: number;
    ExpiryEngineSeconds?: number;
    Evaluation?: WarrantyEvaluationDto;
};

