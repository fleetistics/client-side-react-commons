/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { UserSettingsDto } from '@/client-side.Commons/dataLayer/open-api/models/UserSettingsDto';
import type { UserSettingsPutDto } from '@/client-side.Commons/dataLayer/open-api/models/UserSettingsPutDto';
import type { CancelablePromise } from '@/client-side.Commons/dataLayer/open-api/core/CancelablePromise';
import { OpenAPI } from '@/client-side.Commons/dataLayer/open-api/core/OpenAPI';
import { request as __request } from '@/client-side.Commons/dataLayer/open-api/core/request';
export class UserSettingsService {
    /**
     * @param clientApplicationId
     * @param clientDevicePlatformId
     * @returns UserSettingsDto OK
     * @throws ApiError
     */
    public static getApiUsersMeSettings(
        clientApplicationId?: number,
        clientDevicePlatformId?: number,
    ): CancelablePromise<Array<UserSettingsDto>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/users/me/settings',
            query: {
                'clientApplicationId': clientApplicationId,
                'clientDevicePlatformId': clientDevicePlatformId,
            },
        });
    }
    /**
     * @param requestBody
     * @returns UserSettingsDto OK
     * @throws ApiError
     */
    public static putApiUsersMeSettings(
        requestBody: UserSettingsPutDto,
    ): CancelablePromise<UserSettingsDto> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/users/me/settings',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
}
