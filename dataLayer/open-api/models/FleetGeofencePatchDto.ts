/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { GeofenceAppliesToDto } from './GeofenceAppliesToDto';
import type { GeofenceGeometryDto } from './GeofenceGeometryDto';
export type FleetGeofencePatchDto = {
    Name?: string;
    TypeId?: number | null;
    AlertOnId?: number | null;
    IsActive?: boolean | null;
    Geometry?: GeofenceGeometryDto;
    AppliesTo?: GeofenceAppliesToDto;
};

