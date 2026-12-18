/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type AuditLogRowDto = {
    Id?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    Date?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    SessionLoginDate?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    SessionLogoutDate?: number;
    IsSessionActive?: boolean;
    UserId?: number;
    UserName?: string;
    IsSystem?: boolean;
    CategoryId?: number;
    CategoryName?: string;
    ActionTypeId?: number;
    ActionTypeName?: string;
    Summary?: string;
    Details?: string;
    ClientIp?: string;
};

