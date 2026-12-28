/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CheckoutLastReminderDto } from './CheckoutLastReminderDto';
import type { CheckoutPartDto } from './CheckoutPartDto';
import type { CheckoutRowDto } from './CheckoutRowDto';
export type CheckoutDto = {
    Row: CheckoutRowDto;
    PersonEmail?: string;
    Note?: string;
    CreatedBy?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate?: number;
    ReturnStateId?: number;
    ReturnedBy?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    ReturnRecordedDate?: number;
    Today: string;
    Parts: Array<CheckoutPartDto>;
    LastReminder?: CheckoutLastReminderDto;
};

