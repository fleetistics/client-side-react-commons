/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CompanyDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyDto';
import type { CompanyUserManagementContextDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyUserManagementContextDto';
import type { PermissionRoleDto } from '@/client-side.Commons/dataLayer/open-api/models/PermissionRoleDto';
import type { User2CompanyDto } from '@/client-side.Commons/dataLayer/open-api/models/User2CompanyDto';
import type { User2CompanyPatchDto } from '@/client-side.Commons/dataLayer/open-api/models/User2CompanyPatchDto';
import type { User2GroupDto } from '@/client-side.Commons/dataLayer/open-api/models/User2GroupDto';
import type { User2GroupPatchDto } from '@/client-side.Commons/dataLayer/open-api/models/User2GroupPatchDto';
import type { UserDto } from '@/client-side.Commons/dataLayer/open-api/models/UserDto';
import type { UserGroupCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/UserGroupCreateDto';
import type { UserGroupDto } from '@/client-side.Commons/dataLayer/open-api/models/UserGroupDto';
import type { UserGroupPatchDto } from '@/client-side.Commons/dataLayer/open-api/models/UserGroupPatchDto';
import type { UserJoinInvitationDto } from '@/client-side.Commons/dataLayer/open-api/models/UserJoinInvitationDto';
import type { UserJoinRequestDto } from '@/client-side.Commons/dataLayer/open-api/models/UserJoinRequestDto';
import type { CancelablePromise } from '@/client-side.Commons/dataLayer/open-api/core/CancelablePromise';
import { OpenAPI } from '@/client-side.Commons/dataLayer/open-api/core/OpenAPI';
import { request as __request } from '@/client-side.Commons/dataLayer/open-api/core/request';
export class CompanyAdminService {
    /**
     * @returns CompanyDto OK
     * @throws ApiError
     */
    public static getApiCompanyAdminCompany(): CancelablePromise<CompanyDto> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/company-admin/company',
            errors: {
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * @returns CompanyUserManagementContextDto OK
     * @throws ApiError
     */
    public static getApiCompanyAdminUserManagementContext(): CancelablePromise<CompanyUserManagementContextDto> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/company-admin/user-management-context',
            errors: {
                403: `Forbidden`,
            },
        });
    }
    /**
     * @returns UserDto OK
     * @throws ApiError
     */
    public static getApiCompanyAdminActiveCompanyUsers(): CancelablePromise<Array<UserDto>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/company-admin/active-company-users',
            errors: {
                403: `Forbidden`,
            },
        });
    }
    /**
     * @returns UserDto OK
     * @throws ApiError
     */
    public static getApiCompanyAdminNotActiveRelatedUsers(): CancelablePromise<Array<UserDto>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/company-admin/not-active-related-users',
            errors: {
                403: `Forbidden`,
            },
        });
    }
    /**
     * @returns User2CompanyDto OK
     * @throws ApiError
     */
    public static getApiCompanyAdminUser2Company(): CancelablePromise<Array<User2CompanyDto>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/company-admin/user2company',
            errors: {
                403: `Forbidden`,
            },
        });
    }
    /**
     * @param userId
     * @param requestBody
     * @returns void
     * @throws ApiError
     */
    public static patchApiCompanyAdminUser2Company(
        userId: number,
        requestBody: User2CompanyPatchDto,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/api/company-admin/user2company/{userId}',
            path: {
                'userId': userId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Bad Request`,
                403: `Forbidden`,
                404: `Not Found`,
                409: `Conflict`,
            },
        });
    }
    /**
     * @param userId
     * @param requestBody
     * @returns void
     * @throws ApiError
     */
    public static patchApiCompanyAdminUser2Group(
        userId: number,
        requestBody: User2GroupPatchDto,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/api/company-admin/user2group/{userId}',
            path: {
                'userId': userId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Bad Request`,
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * @returns PermissionRoleDto OK
     * @throws ApiError
     */
    public static getApiCompanyAdminPermissionRoles(): CancelablePromise<Array<PermissionRoleDto>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/company-admin/permission-roles',
            errors: {
                403: `Forbidden`,
            },
        });
    }
    /**
     * @returns UserGroupDto OK
     * @throws ApiError
     */
    public static getApiCompanyAdminUserGroups(): CancelablePromise<Array<UserGroupDto>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/company-admin/user-groups',
            errors: {
                403: `Forbidden`,
            },
        });
    }
    /**
     * @param requestBody
     * @returns UserGroupDto Created
     * @throws ApiError
     */
    public static postApiCompanyAdminUserGroups(
        requestBody: UserGroupCreateDto,
    ): CancelablePromise<UserGroupDto> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/company-admin/user-groups',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Bad Request`,
                403: `Forbidden`,
                409: `Conflict`,
            },
        });
    }
    /**
     * @param groupId
     * @param requestBody
     * @returns void
     * @throws ApiError
     */
    public static patchApiCompanyAdminUserGroups(
        groupId: number,
        requestBody: UserGroupPatchDto,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/api/company-admin/user-groups/{groupId}',
            path: {
                'groupId': groupId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Bad Request`,
                403: `Forbidden`,
                404: `Not Found`,
                409: `Conflict`,
            },
        });
    }
    /**
     * @param groupId
     * @returns void
     * @throws ApiError
     */
    public static deleteApiCompanyAdminUserGroups(
        groupId: number,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/api/company-admin/user-groups/{groupId}',
            path: {
                'groupId': groupId,
            },
            errors: {
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * @returns User2GroupDto OK
     * @throws ApiError
     */
    public static getApiCompanyAdminUser2Group(): CancelablePromise<Array<User2GroupDto>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/company-admin/user2group',
            errors: {
                403: `Forbidden`,
            },
        });
    }
    /**
     * @returns UserJoinInvitationDto OK
     * @throws ApiError
     */
    public static getApiCompanyAdminUserJoinInvitations(): CancelablePromise<Array<UserJoinInvitationDto>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/company-admin/user-join-invitations',
            errors: {
                403: `Forbidden`,
            },
        });
    }
    /**
     * @returns UserJoinRequestDto OK
     * @throws ApiError
     */
    public static getApiCompanyAdminUserJoinRequests(): CancelablePromise<Array<UserJoinRequestDto>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/company-admin/user-join-requests',
            errors: {
                403: `Forbidden`,
            },
        });
    }
}
