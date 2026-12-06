/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ApplicationPageDto } from '@/client-side.Commons/dataLayer/open-api/models/ApplicationPageDto';
import type { SyncPagesDto } from '@/client-side.Commons/dataLayer/open-api/models/SyncPagesDto';
import type { SyncPagesResultDto } from '@/client-side.Commons/dataLayer/open-api/models/SyncPagesResultDto';
import type { UpdatePageDto } from '@/client-side.Commons/dataLayer/open-api/models/UpdatePageDto';
import type { CancelablePromise } from '@/client-side.Commons/dataLayer/open-api/core/CancelablePromise';
import { OpenAPI } from '@/client-side.Commons/dataLayer/open-api/core/OpenAPI';
import { request as __request } from '@/client-side.Commons/dataLayer/open-api/core/request';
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
