/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SalesSignatureDto } from './SalesSignatureDto';
import type { SalesSnapshot } from './SalesSnapshot';
import type { SavedLocationDto } from './SavedLocationDto';
export type SalesSigningDto = {
    Quote: SalesSnapshot;
    HasHardware: boolean;
    ConsentText: string;
    SiteMode: string;
    AsksInstallDate: boolean;
    Today: string;
    SavedLocations: Array<SavedLocationDto>;
    State: string;
    Version: number;
    CanSign: boolean;
    WhyNot?: string;
    Changes: Array<string>;
    Message?: string;
    Signature?: SalesSignatureDto;
    PaymentMethods?: Array<number>;
};

