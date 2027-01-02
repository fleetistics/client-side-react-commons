/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { RouteHistoryRouteDto } from './RouteHistoryRouteDto';
export type RouteHistoryDto = {
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    From?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    To?: number;
    Routes?: Array<RouteHistoryRouteDto>;
};

