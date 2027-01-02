/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { RoleMenuItemGrantDto } from './RoleMenuItemGrantDto';
import type { RoleMenuItemPermissionDto } from './RoleMenuItemPermissionDto';
export type RoleMenuPermissionsDto = {
    RoleId: number;
    RoleName: string;
    IsSystem: boolean;
    IsOverridden: boolean;
    Items?: Array<RoleMenuItemPermissionDto>;
    PortalAdminSetCount?: number;
    OwnRights?: Array<RoleMenuItemGrantDto>;
};

