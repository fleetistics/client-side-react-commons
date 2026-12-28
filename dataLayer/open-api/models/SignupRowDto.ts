/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type SignupRowDto = {
    UserId?: number;
    Name?: string;
    EmailDomain?: string;
    Phone?: string;
    Companies?: Array<string>;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    FirstSignIn?: number;
    Flags?: Array<string>;
    Status?: string;
    ChangedElsewhere?: boolean;
    CanApprove?: boolean;
    CanBlock?: boolean;
    CanUnblock?: boolean;
};

