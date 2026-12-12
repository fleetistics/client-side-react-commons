/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { OpportunityProductDto } from './OpportunityProductDto';
export type OpportunityDto = {
    Id: number;
    Name: string;
    CompanyId: number;
    CompanyName: string;
    IsPipelineLead: boolean;
    StageId: number;
    Probability: number;
    Amount: number;
    CloseDate: string;
    OwnerUserId: number;
    OwnerName: string;
    Products: Array<OpportunityProductDto>;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    ClosedAt?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate: number;
    Version: string;
};

