/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { RouteHistoryPointDto } from './RouteHistoryPointDto';
import type { RouteHistoryStopDto } from './RouteHistoryStopDto';
export type RouteHistoryRouteDto = {
    DeviceId?: number;
    IsSimplified?: boolean;
    Segments?: Array<Array<RouteHistoryPointDto>>;
    Stops?: Array<RouteHistoryStopDto>;
};

