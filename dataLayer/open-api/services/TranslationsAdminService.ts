/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CreateLanguageDto } from '@/client-side.Commons/dataLayer/open-api/models/CreateLanguageDto';
import type { LanguageDto } from '@/client-side.Commons/dataLayer/open-api/models/LanguageDto';
import type { TranslationEntryDto } from '@/client-side.Commons/dataLayer/open-api/models/TranslationEntryDto';
import type { TranslationTokenAdminDto } from '@/client-side.Commons/dataLayer/open-api/models/TranslationTokenAdminDto';
import type { UpdateTranslationDto } from '@/client-side.Commons/dataLayer/open-api/models/UpdateTranslationDto';
import type { CancelablePromise } from '@/client-side.Commons/dataLayer/open-api/core/CancelablePromise';
import { OpenAPI } from '@/client-side.Commons/dataLayer/open-api/core/OpenAPI';
import { request as __request } from '@/client-side.Commons/dataLayer/open-api/core/request';
export class TranslationsAdminService {
    /**
     * @returns LanguageDto OK
     * @throws ApiError
     */
    public static getApiLanguagesAll(): CancelablePromise<Array<LanguageDto>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/languages/all',
        });
    }
    /**
     * @param requestBody
     * @returns LanguageDto OK
     * @throws ApiError
     */
    public static postApiLanguages(
        requestBody: CreateLanguageDto,
    ): CancelablePromise<LanguageDto> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/languages',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @param lang
     * @returns TranslationTokenAdminDto OK
     * @throws ApiError
     */
    public static getApiTranslationsTokens(
        lang: string,
    ): CancelablePromise<Array<TranslationTokenAdminDto>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/translations/{lang}/tokens',
            path: {
                'lang': lang,
            },
            errors: {
                404: `Not Found`,
            },
        });
    }
    /**
     * @param lang
     * @param tokenId
     * @param requestBody
     * @returns TranslationEntryDto OK
     * @throws ApiError
     */
    public static patchApiTranslations(
        lang: string,
        tokenId: number,
        requestBody: UpdateTranslationDto,
    ): CancelablePromise<TranslationEntryDto> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/api/translations/{lang}/{tokenId}',
            path: {
                'lang': lang,
                'tokenId': tokenId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                404: `Not Found`,
            },
        });
    }
}
