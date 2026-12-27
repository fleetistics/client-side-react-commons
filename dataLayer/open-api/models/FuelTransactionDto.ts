/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { FuelTransactionChangeDto } from './FuelTransactionChangeDto';
export type FuelTransactionDto = {
    ProviderNumber?: string;
    TankCapacityLitres?: number;
    DistanceMetres?: number;
    LitresPer100Km?: number;
    AssetEditable?: boolean;
    ImportedByName?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate?: number;
    Changes?: Array<FuelTransactionChangeDto>;
    Id?: number;
    Number?: number;
    Date?: string;
    Time?: string;
    DriverName?: string;
    CardLast4?: string;
    AssetId?: number;
    AssetCode?: string;
    AssetText?: string;
    Station?: string;
    FuelLitres?: number;
    PricePerLitre?: number;
    FuelAmount?: number;
    DefLitres?: number;
    DefAmount?: number;
    NonFuelAmount?: number;
    StartPercent?: number;
    EndPercent?: number;
    OverCapLitres?: number;
    DispositionId?: number;
    Version?: string;
};

