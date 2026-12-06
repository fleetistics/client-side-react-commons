/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { MessageRecipientDto } from '@/client-side.Commons/dataLayer/open-api/models/MessageRecipientDto';
import type { PatchUserMessageDto } from '@/client-side.Commons/dataLayer/open-api/models/PatchUserMessageDto';
import type { SendUserMessageDto } from '@/client-side.Commons/dataLayer/open-api/models/SendUserMessageDto';
import type { UserMessageLookupsDto } from '@/client-side.Commons/dataLayer/open-api/models/UserMessageLookupsDto';
import type { UserMessageRowDto } from '@/client-side.Commons/dataLayer/open-api/models/UserMessageRowDto';
import type { CancelablePromise } from '@/client-side.Commons/dataLayer/open-api/core/CancelablePromise';
import { OpenAPI } from '@/client-side.Commons/dataLayer/open-api/core/OpenAPI';
import { request as __request } from '@/client-side.Commons/dataLayer/open-api/core/request';
export class MessagesService {
    /**
     * @returns UserMessageLookupsDto OK
     * @throws ApiError
     */
    public static getApiMessagesLookups(): CancelablePromise<UserMessageLookupsDto> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/messages/lookups',
        });
    }
    /**
     * @returns UserMessageRowDto OK
     * @throws ApiError
     */
    public static getApiMessages(): CancelablePromise<Array<UserMessageRowDto>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/messages',
        });
    }
    /**
     * @param requestBody
     * @returns UserMessageRowDto Created
     * @throws ApiError
     */
    public static postApiMessages(
        requestBody: SendUserMessageDto,
    ): CancelablePromise<UserMessageRowDto> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/messages',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Bad Request`,
                403: `Forbidden`,
            },
        });
    }
    /**
     * @param q
     * @returns MessageRecipientDto OK
     * @throws ApiError
     */
    public static getApiMessagesRecipients(
        q?: string,
    ): CancelablePromise<Array<MessageRecipientDto>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/messages/recipients',
            query: {
                'q': q,
            },
            errors: {
                403: `Forbidden`,
            },
        });
    }
    /**
     * @param messageId
     * @param requestBody
     * @returns UserMessageRowDto OK
     * @throws ApiError
     */
    public static patchApiMessages(
        messageId: number,
        requestBody: PatchUserMessageDto,
    ): CancelablePromise<UserMessageRowDto> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/api/messages/{messageId}',
            path: {
                'messageId': messageId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                404: `Not Found`,
            },
        });
    }
}
