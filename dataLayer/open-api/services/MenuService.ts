/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { MenuItemDto } from '@/client-side.Commons/dataLayer/open-api/models/MenuItemDto';
import type { CancelablePromise } from '@/client-side.Commons/dataLayer/open-api/core/CancelablePromise';
import { OpenAPI } from '@/client-side.Commons/dataLayer/open-api/core/OpenAPI';
import { request as __request } from '@/client-side.Commons/dataLayer/open-api/core/request';
export class MenuService {
    /**
     * @returns MenuItemDto OK
     * @throws ApiError
     */
    public static getApiMenu(): CancelablePromise<Array<MenuItemDto>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/menu',
        });
    }
    /**
     * @returns string OK
     * @throws ApiError
     */
    public static getApiMenuRestrictedPaths(): CancelablePromise<Array<string>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/menu/restricted-paths',
        });
    }
}
