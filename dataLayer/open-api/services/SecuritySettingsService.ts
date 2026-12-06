/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SecuritySettingsDto } from '@/client-side.Commons/dataLayer/open-api/models/SecuritySettingsDto';
import type { CancelablePromise } from '@/client-side.Commons/dataLayer/open-api/core/CancelablePromise';
import { OpenAPI } from '@/client-side.Commons/dataLayer/open-api/core/OpenAPI';
import { request as __request } from '@/client-side.Commons/dataLayer/open-api/core/request';
export class SecuritySettingsService {
    /**
     * @returns SecuritySettingsDto OK
     * @throws ApiError
     */
    public static getApiAuthSecuritySettings(): CancelablePromise<SecuritySettingsDto> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/auth/security-settings',
        });
    }
}
