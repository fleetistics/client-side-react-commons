/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { GeofenceAppliesToDto } from './GeofenceAppliesToDto';
import type { GeofenceGeometryDto } from './GeofenceGeometryDto';
export type FleetGeofenceDto = {
    Id?: number;
    Name: string;
    TypeId?: number;
    AlertOnId?: number;
    IsActive?: boolean;
    Geometry: GeofenceGeometryDto;
    AppliesTo: GeofenceAppliesToDto;
};

