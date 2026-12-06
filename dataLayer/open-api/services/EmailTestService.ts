/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { EmailTestAcceptedDto } from '@/client-side.Commons/dataLayer/open-api/models/EmailTestAcceptedDto';
import type { EmailTestRequestDto } from '@/client-side.Commons/dataLayer/open-api/models/EmailTestRequestDto';
import type { EmailTestStatusDto } from '@/client-side.Commons/dataLayer/open-api/models/EmailTestStatusDto';
import type { ResetPasswordEmailTestRequestDto } from '@/client-side.Commons/dataLayer/open-api/models/ResetPasswordEmailTestRequestDto';
import type { CancelablePromise } from '@/client-side.Commons/dataLayer/open-api/core/CancelablePromise';
import { OpenAPI } from '@/client-side.Commons/dataLayer/open-api/core/OpenAPI';
import { request as __request } from '@/client-side.Commons/dataLayer/open-api/core/request';
export class EmailTestService {
    /**
     * @param requestBody
     * @returns EmailTestAcceptedDto Accepted
     * @throws ApiError
     */
    public static postApiTestEmail(
        requestBody: EmailTestRequestDto,
    ): CancelablePromise<EmailTestAcceptedDto> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/test/email',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Bad Request`,
                404: `Not Found`,
                409: `Conflict`,
            },
        });
    }
    /**
     * @param requestBody
     * @returns EmailTestAcceptedDto Accepted
     * @throws ApiError
     */
    public static postApiTestEmailResetPassword(
        requestBody: ResetPasswordEmailTestRequestDto,
    ): CancelablePromise<EmailTestAcceptedDto> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/test/email/reset-password',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Bad Request`,
                409: `Conflict`,
                422: `Unprocessable Entity`,
            },
        });
    }
    /**
     * @param reference
     * @returns EmailTestStatusDto OK
     * @throws ApiError
     */
    public static getApiTestEmail(
        reference: string,
    ): CancelablePromise<EmailTestStatusDto> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/test/email/{reference}',
            path: {
                'reference': reference,
            },
            errors: {
                404: `Not Found`,
            },
        });
    }
}
