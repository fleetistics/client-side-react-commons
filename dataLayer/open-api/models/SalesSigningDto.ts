/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SalesSignatureDto } from './SalesSignatureDto';
import type { SalesSnapshot } from './SalesSnapshot';
export type SalesSigningDto = {
    Quote: SalesSnapshot;
    HasHardware: boolean;
    State: string;
    Version: number;
    CanSign: boolean;
    WhyNot?: string;
    Changes: Array<string>;
    Message?: string;
    Signature?: SalesSignatureDto;
};

