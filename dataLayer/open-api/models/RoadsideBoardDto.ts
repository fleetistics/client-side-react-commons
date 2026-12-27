/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { RoadsideEventDto } from './RoadsideEventDto';
export type RoadsideBoardDto = {
    Events?: Array<RoadsideEventDto>;
    ActiveNow?: number;
    Dispatched?: number;
    Events30Days?: number;
    EventsFrom?: string;
    EventsTo?: string;
    AverageResponseMinutes?: number;
};

