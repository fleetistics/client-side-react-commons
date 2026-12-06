/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { MenuEditorDto } from '@/client-side.Commons/dataLayer/open-api/models/MenuEditorDto';
import type { SaveMenuDto } from '@/client-side.Commons/dataLayer/open-api/models/SaveMenuDto';
import type { CancelablePromise } from '@/client-side.Commons/dataLayer/open-api/core/CancelablePromise';
import { OpenAPI } from '@/client-side.Commons/dataLayer/open-api/core/OpenAPI';
import { request as __request } from '@/client-side.Commons/dataLayer/open-api/core/request';
export class MenuAdminService {
    /**
     * @returns MenuEditorDto OK
     * @throws ApiError
     */
    public static getApiAdminMenu(): CancelablePromise<MenuEditorDto> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/admin/menu',
            errors: {
                404: `Not Found`,
            },
        });
    }
    /**
     * @param requestBody
     * @returns MenuEditorDto OK
     * @throws ApiError
     */
    public static putApiAdminMenu(
        requestBody: SaveMenuDto,
    ): CancelablePromise<MenuEditorDto> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/admin/menu',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Bad Request`,
                409: `Conflict`,
            },
        });
    }
}
