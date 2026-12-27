/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { FormFieldDto } from './FormFieldDto';
export type FormDto = {
    Id?: number;
    StatusId?: number;
    PublishedNumber?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    PublishedDate?: number;
    HasUnpublishedChanges?: boolean;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    UpdatedDate?: number;
    Version: string;
    Name?: string;
    Description?: string;
    CategoryId?: number;
    LogoId?: number;
    LogoPosition?: number;
    LogoSize?: number;
    Fields?: Array<FormFieldDto>;
};

