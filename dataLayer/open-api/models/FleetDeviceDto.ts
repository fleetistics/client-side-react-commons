/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type FleetDeviceDto = {
    Id?: number;
    Name?: string;
    SerialNumber?: string;
    ProviderId?: number;
    ProviderName?: string;
    TypeName?: string;
    IsMobile?: boolean;
    OnMap?: boolean;
    HasStateData?: boolean;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    LastCommunicationDate?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    LastLocationDate?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    FirstLocationDate?: number;
    OdometerMeters?: number;
    BatteryPercent?: number;
    BatteryVoltage?: number;
    FuelLevelPercent?: number;
    EngineFault?: boolean;
    EngineSeconds?: number;
    AssetId?: number;
    AssetCode?: string;
    AssetName?: string;
    OrgUnitId?: number;
    OrgUnitName?: string;
    WarningFlags?: number;
};

