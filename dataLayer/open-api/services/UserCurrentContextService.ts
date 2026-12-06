/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CancelablePromise } from '@/client-side.Commons/dataLayer/open-api/core/CancelablePromise';
import { OpenAPI } from '@/client-side.Commons/dataLayer/open-api/core/OpenAPI';
import { request as __request } from '@/client-side.Commons/dataLayer/open-api/core/request';
export class UserCurrentContextService {
    /**
     * @returns number OK
     * @throws ApiError
     */
    public static getApiUsersMeActiveTeamId(): CancelablePromise<number> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/users/me/active-team-id',
        });
    }
}
