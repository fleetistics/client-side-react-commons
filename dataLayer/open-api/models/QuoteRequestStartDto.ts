/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { QuoteRequestDto } from './QuoteRequestDto';
import type { SalesLineInDto } from './SalesLineInDto';
export type QuoteRequestStartDto = {
    Request: QuoteRequestDto;
    ContactUserId: number;
    Lines: Array<SalesLineInDto>;
    LeftOut: Array<string>;
};

