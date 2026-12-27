/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type TimeOffRowDto = {
    Id?: number;
    Number?: number;
    PersonName?: string;
    TypeId?: number;
    OtherType?: string;
    StartDate?: string;
    EndDate?: string;
    Days?: number;
    WhenId?: number;
    StatusId?: number;
    ApproverName?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    DecidedDate?: number;
    Note?: string;
    Reason?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate?: number;
    CanDecide?: boolean;
    CanCancel?: boolean;
};

