/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { UserDto } from '@/client-side.Commons/dataLayer/open-api/models/UserDto';
import type { UserPatchDto } from '@/client-side.Commons/dataLayer/open-api/models/UserPatchDto';
import type { CancelablePromise } from '@/client-side.Commons/dataLayer/open-api/core/CancelablePromise';
import { OpenAPI } from '@/client-side.Commons/dataLayer/open-api/core/OpenAPI';
import { request as __request } from '@/client-side.Commons/dataLayer/open-api/core/request';
export class UserService {
    /**
     * @returns UserDto OK
     * @throws ApiError
     */
    public static getApiUsersMe(): CancelablePromise<UserDto> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/users/me',
            errors: {
                404: `Not Found`,
            },
        });
    }
    /**
     * @param userId
     * @returns void
     * @throws ApiError
     */
    public static putApiUsers(
        userId: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/users/{userId}',
            path: {
                'userId': userId,
            },
            errors: {
                405: `Method Not Allowed`,
            },
        });
    }
    /**
     * @param userId
     * @param requestBody
     * @returns any OK
     * @throws ApiError
     */
    public static patchApiUsers(
        userId: number,
        requestBody: UserPatchDto,
    ): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/api/users/{userId}',
            path: {
                'userId': userId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * @returns void
     * @throws ApiError
     */
    public static postApiUsers(): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/users',
            errors: {
                405: `Method Not Allowed`,
            },
        });
    }
}
