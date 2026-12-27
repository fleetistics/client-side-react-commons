/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ExpenseAssetDto } from './ExpenseAssetDto';
import type { ExpenseChangeDto } from './ExpenseChangeDto';
import type { ExpenseFileDto } from './ExpenseFileDto';
export type ExpenseDto = {
    Id?: number;
    Number?: number;
    CategoryId?: number;
    ExpenseDate?: string;
    Item: string;
    Vendor?: string;
    Job?: string;
    Amount?: number;
    Tip?: number;
    Tax?: number;
    Total?: number;
    Miles?: number;
    MileageRate?: number;
    KindId?: number;
    IsReimbursable?: boolean;
    Notes?: string;
    StatusId?: number;
    CreatedByName?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate?: number;
    DecidedByName?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    DecidedDate?: number;
    Reason?: string;
    Assets: Array<ExpenseAssetDto>;
    Files: Array<ExpenseFileDto>;
    History: Array<ExpenseChangeDto>;
    Version: string;
};

