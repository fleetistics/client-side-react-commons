/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { MissionContextDelta } from '../models/MissionContextDelta';
import type { MissionContextDeltaRequest } from '../models/MissionContextDeltaRequest';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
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
