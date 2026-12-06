/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { FullMissionDto } from '@/client-side.Commons/dataLayer/open-api/models/FullMissionDto';
import type { JoinMissionRequestData } from '@/client-side.Commons/dataLayer/open-api/models/JoinMissionRequestData';
import type { MissionCreatePatchDto } from '@/client-side.Commons/dataLayer/open-api/models/MissionCreatePatchDto';
import type { MissionPrimaryTargetUserAssignDto } from '@/client-side.Commons/dataLayer/open-api/models/MissionPrimaryTargetUserAssignDto';
import type { MissionPrimaryTargetUserDto } from '@/client-side.Commons/dataLayer/open-api/models/MissionPrimaryTargetUserDto';
import type { CancelablePromise } from '@/client-side.Commons/dataLayer/open-api/core/CancelablePromise';
import { OpenAPI } from '@/client-side.Commons/dataLayer/open-api/core/OpenAPI';
import { request as __request } from '@/client-side.Commons/dataLayer/open-api/core/request';
export class MissionService {
    /**
     * @returns FullMissionDto OK
     * @throws ApiError
     */
    public static getApiMissionCreating(): CancelablePromise<FullMissionDto> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/mission/creating',
        });
    }
    /**
     * @returns FullMissionDto OK
     * @throws ApiError
     */
    public static getApiMissionActive(): CancelablePromise<FullMissionDto> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/mission/active',
        });
    }
    /**
     * @param requestBody
     * @returns number Created
     * @throws ApiError
     */
    public static postApiMission(
        requestBody: MissionCreatePatchDto,
    ): CancelablePromise<number> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/mission',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Bad Request`,
            },
        });
    }
    /**
     * @param missionId
     * @param requestBody
     * @returns MissionPrimaryTargetUserDto OK
     * @throws ApiError
     */
    public static putApiMissionPrimaryTargetUser(
        missionId: number,
        requestBody: MissionPrimaryTargetUserAssignDto,
    ): CancelablePromise<MissionPrimaryTargetUserDto> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/mission/{missionId}/primary-target-user',
            path: {
                'missionId': missionId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Bad Request`,
            },
        });
    }
    /**
     * @param missionId
     * @param requestBody
     * @returns FullMissionDto OK
     * @throws ApiError
     */
    public static patchApiMission(
        missionId: number,
        requestBody: MissionCreatePatchDto,
    ): CancelablePromise<FullMissionDto> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/api/mission/{missionId}',
            path: {
                'missionId': missionId,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param missionId
     * @returns void
     * @throws ApiError
     */
    public static postApiMissionStart(
        missionId: number,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/mission/{missionId}/start',
            path: {
                'missionId': missionId,
            },
        });
    }
    /**
     * @returns void
     * @throws ApiError
     */
    public static postApiMissionComplete(): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/mission/complete',
            errors: {
                404: `Not Found`,
            },
        });
    }
    /**
     * @returns void
     * @throws ApiError
     */
    public static postApiMissionLeave(): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/mission/leave',
            errors: {
                404: `Not Found`,
            },
        });
    }
    /**
     * @param requestBody
     * @returns void
     * @throws ApiError
     */
    public static postApiMissionJoin(
        requestBody: JoinMissionRequestData,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/mission/join',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                404: `Not Found`,
                409: `Conflict`,
            },
        });
    }
}
