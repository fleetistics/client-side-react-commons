/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { MapWeatherFieldDto } from './MapWeatherFieldDto';
import type { MapWeatherTilesDto } from './MapWeatherTilesDto';
import type { MapWeatherTimeDto } from './MapWeatherTimeDto';
import type { MapWeatherVehiclesDto } from './MapWeatherVehiclesDto';
export type MapWeatherLayerDto = {
    Key?: string;
    Name?: string;
    Kind?: string;
    Provider?: string;
    Attribution?: string;
    Quantity?: string;
    ColorStops?: Array<any[]>;
    Opacity?: number;
    Time?: MapWeatherTimeDto;
    Field?: MapWeatherFieldDto;
    Tiles?: MapWeatherTilesDto;
    Vehicles?: MapWeatherVehiclesDto;
};

