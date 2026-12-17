/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { MapWeatherAlertDto } from './MapWeatherAlertDto';
export type MapWeatherRoadItemDto = {
    DeviceId?: number;
    Time?: number;
    Latitude?: number;
    Longitude?: number;
    RoadState?: number;
    RoadTempC?: number;
    AirTempC?: number;
    PrecipitationMmH?: number;
    WindMs?: number;
    Alerts?: Array<MapWeatherAlertDto>;
};

