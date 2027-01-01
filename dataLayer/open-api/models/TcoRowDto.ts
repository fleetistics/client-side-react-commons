/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { TcoCellDto } from './TcoCellDto';
export type TcoRowDto = {
    AssetId?: number;
    AssetCode: string;
    AssetName?: string;
    FirstEntry?: string;
    LastEntry?: string;
    Months: Array<TcoCellDto>;
    Total: TcoCellDto;
};

