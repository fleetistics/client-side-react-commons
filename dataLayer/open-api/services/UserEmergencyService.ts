/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CompleteUserEmergencyAlertDto } from '@/client-side.Commons/dataLayer/open-api/models/CompleteUserEmergencyAlertDto';
import type { CreateUserEmergencyAlertDto } from '@/client-side.Commons/dataLayer/open-api/models/CreateUserEmergencyAlertDto';
import type { MyUserEmergencyAlertDto } from '@/client-side.Commons/dataLayer/open-api/models/MyUserEmergencyAlertDto';
import type { UserEmergencyAlertDto } from '@/client-side.Commons/dataLayer/open-api/models/UserEmergencyAlertDto';
import type { CancelablePromise } from '@/client-side.Commons/dataLayer/open-api/core/CancelablePromise';
import { OpenAPI } from '@/client-side.Commons/dataLayer/open-api/core/OpenAPI';
import { request as __request } from '@/client-side.Commons/dataLayer/open-api/core/request';
export class UserEmergencyService {
    /**
     * @param requestBody
     * @returns UserEmergencyAlertDto Created
     * @throws ApiError
     */
    public static postApiUsersMeEmergencyAlert(
        requestBody: CreateUserEmergencyAlertDto,
    ): CancelablePromise<UserEmergencyAlertDto> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/users/me/emergency-alert',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @returns MyUserEmergencyAlertDto OK
     * @throws ApiError
     */
    public static getApiUsersMeActiveEmergencyAlert(): CancelablePromise<MyUserEmergencyAlertDto> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/users/me/active-emergency-alert',
            errors: {
                404: `Not Found`,
            },
        });
    }
    /**
     * @param requestBody
     * @returns UserEmergencyAlertDto OK
     * @throws ApiError
     */
    public static postApiUsersMeEmergencyAlertComplete(
        requestBody: CompleteUserEmergencyAlertDto,
    ): CancelablePromise<UserEmergencyAlertDto> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/users/me/emergency-alert/complete',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                404: `Not Found`,
            },
        });
    }
    /**
     * @param userId
     * @param requestBody
     * @returns UserEmergencyAlertDto Created
     * @throws ApiError
     */
    public static postApiUsersEmergencyAlert(
        userId: number,
        requestBody: CreateUserEmergencyAlertDto,
    ): CancelablePromise<UserEmergencyAlertDto> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/users/{userId}/emergency-alert',
            path: {
                'userId': userId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                404: `Not Found`,
            },
        });
    }
    /**
     * @param userId
     * @param requestBody
     * @returns UserEmergencyAlertDto OK
     * @throws ApiError
     */
    public static postApiUsersEmergencyAlertComplete(
        userId: number,
        requestBody: CompleteUserEmergencyAlertDto,
    ): CancelablePromise<UserEmergencyAlertDto> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/users/{userId}/emergency-alert/complete',
            path: {
                'userId': userId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                404: `Not Found`,
            },
        });
    }
}
