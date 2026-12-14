/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { MapIconFileDto } from './MapIconFileDto';
export type MapIconDto = {
    Id?: number;
    Code?: string;
    Name?: string;
    CategoryId?: number;
    Tags?: string;
    StatusId?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    EditedDate?: number;
    Files?: Array<MapIconFileDto>;
};

