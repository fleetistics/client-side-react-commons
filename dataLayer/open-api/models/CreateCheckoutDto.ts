/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CheckoutReminderDto } from './CheckoutReminderDto';
export type CreateCheckoutDto = {
    ItemId?: number;
    AssemblyId?: number;
    AssemblyVersion?: number;
    Quantity?: number;
    PersonUserId?: number;
    OutDate?: string;
    DueDate?: string;
    AssetJob?: string;
    Note?: string;
    Reminder?: CheckoutReminderDto;
};

