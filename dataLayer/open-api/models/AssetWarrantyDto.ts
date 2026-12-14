/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { WarrantyEvaluationDto } from './WarrantyEvaluationDto';
export type AssetWarrantyDto = {
    Id?: number;
    WarrantyTypeId?: number;
    Provider?: string;
    PolicyNumber?: string;
    StartDate?: string;
    ExpiryDate?: string;
    ExpiryMeters?: number;
    ExpiryEngineSeconds?: number;
    Notes?: string;
    Evaluation?: WarrantyEvaluationDto;
};

