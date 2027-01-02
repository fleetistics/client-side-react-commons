/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CaseReminderSaveDto } from './CaseReminderSaveDto';
export type SupportCaseAdminCreateDto = {
    CompanyId?: number;
    ContactName?: string;
    Email?: string;
    CcEmail?: string;
    Phone?: string;
    BestTimeId?: number;
    TimeZone?: string;
    Remark?: string;
    Title?: string;
    Description?: string;
    CategoryId?: number;
    RequestKey?: string;
    Reminder?: CaseReminderSaveDto;
    AiBartEntryId?: number;
    ContactUserId?: number;
};

