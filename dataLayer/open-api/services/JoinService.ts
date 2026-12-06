/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { JoinAcceptedDto } from '@/client-side.Commons/dataLayer/open-api/models/JoinAcceptedDto';
import type { JoinCodeRequestDto } from '@/client-side.Commons/dataLayer/open-api/models/JoinCodeRequestDto';
import type { JoinInfoDto } from '@/client-side.Commons/dataLayer/open-api/models/JoinInfoDto';
import type { CancelablePromise } from '@/client-side.Commons/dataLayer/open-api/core/CancelablePromise';
import { OpenAPI } from '@/client-side.Commons/dataLayer/open-api/core/OpenAPI';
import { request as __request } from '@/client-side.Commons/dataLayer/open-api/core/request';
export class JoinService {
    /**
     * @param requestBody
     * @returns JoinInfoDto OK
     * @throws ApiError
     */
    public static postApiJoinLookup(
        requestBody: JoinCodeRequestDto,
    ): CancelablePromise<JoinInfoDto> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/join/lookup',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                403: `Forbidden`,
                404: `Not Found`,
                429: `Too Many Requests`,
            },
        });
    }
    /**
     * @param requestBody
     * @returns JoinAcceptedDto OK
     * @throws ApiError
     */
    public static postApiJoinAccept(
        requestBody: JoinCodeRequestDto,
    ): CancelablePromise<JoinAcceptedDto> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/join/accept',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                403: `Forbidden`,
                404: `Not Found`,
                409: `Conflict`,
                429: `Too Many Requests`,
            },
        });
    }
    /**
     * @param requestBody
     * @returns void
     * @throws ApiError
     */
    public static postApiJoinDeny(
        requestBody: JoinCodeRequestDto,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/join/deny',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                403: `Forbidden`,
                404: `Not Found`,
                429: `Too Many Requests`,
            },
        });
    }
}
