/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { MenuEditorDto } from '@/client-side.Commons/dataLayer/open-api/models/MenuEditorDto';
import type { SaveMenuDto } from '@/client-side.Commons/dataLayer/open-api/models/SaveMenuDto';
import type { CancelablePromise } from '@/client-side.Commons/dataLayer/open-api/core/CancelablePromise';
import { OpenAPI } from '@/client-side.Commons/dataLayer/open-api/core/OpenAPI';
import { request as __request } from '@/client-side.Commons/dataLayer/open-api/core/request';
export class CompanyMenuService {
    /**
     * @returns MenuEditorDto OK
     * @throws ApiError
     */
    public static getApiCompanyMenu(): CancelablePromise<MenuEditorDto> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/company/menu',
            errors: {
                403: `Forbidden`,
                404: `Not Found`,
            },
        });
    }
    /**
     * @param requestBody
     * @returns MenuEditorDto OK
     * @throws ApiError
     */
    public static putApiCompanyMenu(
        requestBody: SaveMenuDto,
    ): CancelablePromise<MenuEditorDto> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/company/menu',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Bad Request`,
                403: `Forbidden`,
                409: `Conflict`,
            },
        });
    }
    /**
     * @returns MenuEditorDto OK
     * @throws ApiError
     */
    public static deleteApiCompanyMenu(): CancelablePromise<MenuEditorDto> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/api/company/menu',
            errors: {
                403: `Forbidden`,
            },
        });
    }
}
