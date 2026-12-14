/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CompanyMapDeviceStateDto } from './CompanyMapDeviceStateDto';
import type { MapDeviceDto } from './MapDeviceDto';
import type { MapUserDto } from './MapUserDto';
export type CompanyMapContextDelta = {
    DbLastUpdate: number;
    DoReloadAll?: boolean;
    Users?: Array<MapUserDto>;
    Devices?: Array<MapDeviceDto>;
    DeviceMapStates?: Array<CompanyMapDeviceStateDto>;
    MemberIds?: Array<number>;
    MemberSetHash?: string;
    IconConfigVersion?: string;
};

