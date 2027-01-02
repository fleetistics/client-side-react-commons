/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CompanyPriceRefDto } from './CompanyPriceRefDto';
export type CompanyPriceDto = {
    ProductId: number;
    Name: string;
    Sku: string;
    ListPrice?: number;
    Quoted?: CompanyPriceRefDto;
    Invoiced?: CompanyPriceRefDto;
};

