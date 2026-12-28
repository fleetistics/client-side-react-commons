/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type TechnicianRowDto = {
    UserId?: number;
    Name?: string;
    EmployeeNumber?: string;
    JobTitle?: string;
    RatingId?: number;
    QualificationIds?: Array<number>;
    Status?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    StatusSince?: number;
    StatusUntil?: string;
    DepotId?: number;
    DepotName?: string;
    Open?: number;
    Done?: number;
};

