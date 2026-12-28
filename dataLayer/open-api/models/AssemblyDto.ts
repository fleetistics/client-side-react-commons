/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AssemblyPartDto } from './AssemblyPartDto';
export type AssemblyDto = {
    Id?: number;
    Name?: string;
    Code?: string;
    LocationId?: number;
    LocationName?: string;
    OrgUnitId?: number;
    OrgUnitName?: string;
    Note?: string;
    Version?: number;
    UnitsPerKit?: number;
    KitValue?: number;
    Buildable?: number;
    OutNow?: number;
    EverCheckedOut?: boolean;
    Parts: Array<AssemblyPartDto>;
};

