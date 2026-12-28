/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CaseReminderDto } from './CaseReminderDto';
import type { SupportCaseChangeDto } from './SupportCaseChangeDto';
import type { SupportCaseFileDto } from './SupportCaseFileDto';
import type { SupportCaseMessageDto } from './SupportCaseMessageDto';
export type SupportCaseDto = {
    Number?: number;
    CompanyName: string;
    Title: string;
    Description?: string;
    CategoryId?: number;
    PriorityId?: number;
    StatusId?: number;
    ContactName: string;
    Email: string;
    CcEmail?: string;
    Phone: string;
    BestTimeId?: number;
    TimeZone: string;
    Remark?: string;
    CreatedBy?: string;
    AssignedTo?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    LastActivityDate?: number;
    Messages: Array<SupportCaseMessageDto>;
    Files: Array<SupportCaseFileDto>;
    Changes: Array<SupportCaseChangeDto>;
    Reminder?: CaseReminderDto;
};

