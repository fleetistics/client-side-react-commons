/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type TechnicianDto = {
    UserId?: number;
    Name?: string;
    Email?: string;
    Phone?: string;
    DepotId?: number;
    DepotName?: string;
    Version?: string;
    EmployeeNumber?: string;
    JobTitle?: string;
    RatingId?: number;
    QualificationIds?: Array<number>;
    Certifications?: string;
    Manager?: string;
    HourlyRate?: number;
    Status?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    StatusSince?: number;
    StatusUntil?: string;
    TimeOffFrom?: string;
    TimeOffTo?: string;
};

