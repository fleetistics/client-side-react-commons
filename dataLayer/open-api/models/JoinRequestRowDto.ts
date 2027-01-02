/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type JoinRequestRowDto = {
    Id: number;
    UserId: number;
    UserName?: string;
    Email?: string;
    Message?: string;
    InvitationId: number;
    ViaCompanyCode: boolean;
    StatusId: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate: number;
    PermissionRoleId?: number;
    GroupId?: number;
    IsExternal?: boolean;
    Blocked?: boolean;
};

