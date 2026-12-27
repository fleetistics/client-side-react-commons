/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { FormFieldDto } from './FormFieldDto';
export type FormUpdateDto = {
    Publish?: boolean;
    Version?: string;
    Name?: string;
    Description?: string;
    CategoryId?: number;
    LogoId?: number;
    LogoPosition?: number;
    LogoSize?: number;
    Fields?: Array<FormFieldDto>;
};

