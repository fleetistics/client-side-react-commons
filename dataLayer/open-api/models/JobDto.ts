/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { JobHistoryDto } from './JobHistoryDto';
import type { JobInvoiceLinkDto } from './JobInvoiceLinkDto';
import type { JobLineDto } from './JobLineDto';
import type { JobQuoteLinkDto } from './JobQuoteLinkDto';
export type JobDto = {
    Id?: number;
    Number?: number;
    KindId?: number;
    StepId?: number;
    HeldFromStepId?: number;
    HoldReason?: string;
    Title?: string;
    AssetId?: number;
    AssetCode?: string;
    Scope?: string;
    AssigneeUserId?: number;
    AssigneeName?: string;
    PlannedDate?: string;
    PlannedTime?: string;
    DurationMinutes?: number;
    Total?: number;
    RequestId?: number;
    RequestNumber?: number;
    Version?: number;
    Lines: Array<JobLineDto>;
    History: Array<JobHistoryDto>;
    Quotes: Array<JobQuoteLinkDto>;
    Invoices: Array<JobInvoiceLinkDto>;
    CanInvoice?: boolean;
    HasWorkOrder?: boolean;
    AllowedSteps: Array<number>;
    CanEdit?: boolean;
    ContactUserId?: number;
    ContactName?: string;
    CompanyName?: string;
    Phone?: string;
    Email?: string;
    SiteLabel?: string;
    Street?: string;
    City?: string;
    State?: string;
    Zip?: string;
    Item?: string;
};

