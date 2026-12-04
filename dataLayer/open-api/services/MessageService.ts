/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SendMessageRequestData } from '../models/SendMessageRequestData';
import type { UserMessageWithReadStatusDto } from '../models/UserMessageWithReadStatusDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class MessageService {
    /**
     * @param requestBody
     * @returns UserMessageWithReadStatusDto OK
     * @throws ApiError
     */
    public static postApiMessages(
        requestBody: SendMessageRequestData,
    ): CancelablePromise<UserMessageWithReadStatusDto> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/messages',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
}
