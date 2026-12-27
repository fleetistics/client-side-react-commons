/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AssemblyPartWriteDto } from './AssemblyPartWriteDto';
export type UpdateAssemblyDto = {
    Version?: number;
    Name?: string;
    Code?: string;
    LocationId?: number;
    OrgUnitId?: number;
    Note?: string;
    Parts?: Array<AssemblyPartWriteDto>;
};

