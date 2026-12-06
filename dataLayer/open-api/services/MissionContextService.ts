/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { MissionContextDelta } from '@/client-side.Commons/dataLayer/open-api/models/MissionContextDelta';
import type { MissionContextDeltaRequest } from '@/client-side.Commons/dataLayer/open-api/models/MissionContextDeltaRequest';
import type { CancelablePromise } from '@/client-side.Commons/dataLayer/open-api/core/CancelablePromise';
import { OpenAPI } from '@/client-side.Commons/dataLayer/open-api/core/OpenAPI';
import { request as __request } from '@/client-side.Commons/dataLayer/open-api/core/request';
export class MissionContextService {
    /**
     * @param requestBody
     * @returns MissionContextDelta OK
     * @throws ApiError
     */
    public static postApiMissionContext(
        requestBody: MissionContextDeltaRequest,
    ): CancelablePromise<MissionContextDelta> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/mission/context',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                410: `Gone`,
            },
        });
    }
}
