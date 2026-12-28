/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CaseReminderDto } from './CaseReminderDto';
import type { SupportCaseAdminMessageDto } from './SupportCaseAdminMessageDto';
import type { SupportCaseChangeDto } from './SupportCaseChangeDto';
import type { SupportCaseFileDto } from './SupportCaseFileDto';
import type { SupportCaseNoteDto } from './SupportCaseNoteDto';
export type SupportCaseAdminDto = {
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
    AssignedToUserId?: number;
    AssignedTo?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    LastActivityDate?: number;
    DepartmentId?: number;
    TypeId?: number;
    NextStepId?: number;
    ColorTagId?: number;
    ManufacturerCase?: string;
    ShippingTicket?: string;
    Installer?: string;
    Memo?: string;
    InternalVersion?: string;
    Messages: Array<SupportCaseAdminMessageDto>;
    Files: Array<SupportCaseFileDto>;
    Changes: Array<SupportCaseChangeDto>;
    Notes: Array<SupportCaseNoteDto>;
    Reminder?: CaseReminderDto;
};

