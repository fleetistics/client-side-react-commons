/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AssetWarrantyDto } from './AssetWarrantyDto';
export type AssetDto = {
    Id?: number;
    AssetCode?: string;
    AssetTypeId?: number;
    StatusId?: number;
    OwnershipId?: number;
    OrgUnitId?: number;
    OrgUnitName?: string;
    FleetGroupId?: number;
    FleetGroupName?: string;
    GpsDeviceId?: number;
    GpsDeviceName?: string;
    GpsDeviceSerial?: string;
    DriverUserId?: number;
    DriverName?: string;
    DriverIsActive?: boolean;
    AcquisitionCost?: number;
    PurchasePrice?: number;
    MonthlyPayment?: number;
    MonthlyLeasePayment?: number;
    StateId?: number;
    PhotoKey?: string;
    AcquisitionDate?: string;
    InServiceDate?: string;
    RegistrationExpires?: string;
    MeterReadingDate?: string;
    TurnoverDate?: string;
    Year?: number;
    Make?: string;
    Model?: string;
    Trim?: string;
    BodyType?: string;
    Color?: string;
    Vendor?: string;
    EngineMake?: string;
    EngineModel?: string;
    EngineSerial?: string;
    Transmission?: string;
    Drivetrain?: string;
    FuelType?: string;
    TireFront?: string;
    TireRear?: string;
    Spare?: string;
    TrackSize?: string;
    TireManufacturer?: string;
    TireMake?: string;
    TireModel?: string;
    Notes?: string;
    Vin?: string;
    Plate?: string;
    PlateState?: string;
    VehicleClass?: number;
    Cylinders?: number;
    Horsepower?: number;
    TurnoverNotifyDays?: number;
    DisplacementLitres?: number;
    StartingMeters?: number;
    StartingEngineSeconds?: number;
    FuelCapacityLitres?: number;
    DefCapacityLitres?: number;
    BatteryKwh?: number;
    CurbWeightKg?: number;
    GvwrKg?: number;
    PayloadKg?: number;
    TowingCapacityKg?: number;
    WheelbaseMm?: number;
    CargoVolumeLitres?: number;
    LengthMm?: number;
    WidthMm?: number;
    HeightMm?: number;
    WheelSizeInches?: number;
    TirePressureFrontKpa?: number;
    TirePressureRearKpa?: number;
    TireStartMeters?: number;
    TireEndMeters?: number;
    TireStartEngineSeconds?: number;
    TireEndEngineSeconds?: number;
    ManualOdometerMeters?: number;
    ManualEngineSeconds?: number;
    LastServiceOdometerMeters?: number;
    TurnoverMeters?: number;
    TurnoverEngineSeconds?: number;
    PrimaryMeterKindId?: number;
    TurnoverKindId?: number;
    Accessories?: Array<string>;
    Warranties?: Array<AssetWarrantyDto>;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate?: number;
};

