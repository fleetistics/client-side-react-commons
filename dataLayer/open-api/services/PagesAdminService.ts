/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ApplicationPageDto } from '../models/ApplicationPageDto';
import type { SyncPagesDto } from '../models/SyncPagesDto';
import type { SyncPagesResultDto } from '../models/SyncPagesResultDto';
import type { UpdatePageDto } from '../models/UpdatePageDto';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class PagesAdminService {
    /**
     * @param clientApplicationId
     * @returns ApplicationPageDto OK
     * @throws ApiError
     */
    public static getApiAdminPages(
        clientApplicationId?: number,
    ): CancelablePromise<Array<ApplicationPageDto>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/admin/pages',
            query: {
                'clientApplicationId': clientApplicationId,
            },
        });
    }
    /**
     * @param requestBody
     * @returns SyncPagesResultDto OK
     * @throws ApiError
     */
    public static postApiAdminPagesSync(
        requestBody: SyncPagesDto,
    ): CancelablePromise<SyncPagesResultDto> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/admin/pages/sync',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Bad Request`,
            },
        });
    }
    /**
     * @param id
     * @param requestBody
     * @returns void
     * @throws ApiError
     */
    public static putApiAdminPages(
        id: number,
        requestBody: UpdatePageDto,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/admin/pages/{id}',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Bad Request`,
                404: `Not Found`,
            },
        });
    }
}
