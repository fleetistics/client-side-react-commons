/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SendMessageRequestData } from '@/client-side.Commons/dataLayer/open-api/models/SendMessageRequestData';
import type { UserMessageWithReadStatusDto } from '@/client-side.Commons/dataLayer/open-api/models/UserMessageWithReadStatusDto';
import type { CancelablePromise } from '@/client-side.Commons/dataLayer/open-api/core/CancelablePromise';
import { OpenAPI } from '@/client-side.Commons/dataLayer/open-api/core/OpenAPI';
import { request as __request } from '@/client-side.Commons/dataLayer/open-api/core/request';
export class MissionMessageService {
    /**
     * @param requestBody
     * @returns UserMessageWithReadStatusDto OK
     * @throws ApiError
     */
    public static postApiMissionMessages(
        requestBody: SendMessageRequestData,
    ): CancelablePromise<UserMessageWithReadStatusDto> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/mission/messages',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param messageId
     * @returns void
     * @throws ApiError
     */
    public static postApiMissionMessagesRead(
        messageId: number,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/mission/messages/{messageId}/read',
            path: {
                'messageId': messageId,
            },
            errors: {
                404: `Not Found`,
            },
        });
    }
}
