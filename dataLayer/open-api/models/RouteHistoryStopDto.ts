/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type RouteHistoryStopDto = {
    Latitude?: number;
    Longitude?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    Start?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    End?: number;
    DurationSeconds?: number;
    IsOngoing?: boolean;
    StartedBefore?: boolean;
    EndedAfter?: boolean;
};

