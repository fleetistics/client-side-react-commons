/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { LanguageDto } from '@/client-side.Commons/dataLayer/open-api/models/LanguageDto';
import type { ReportUnknownTranslationsDto } from '@/client-side.Commons/dataLayer/open-api/models/ReportUnknownTranslationsDto';
import type { TranslationTableDto } from '@/client-side.Commons/dataLayer/open-api/models/TranslationTableDto';
import type { CancelablePromise } from '@/client-side.Commons/dataLayer/open-api/core/CancelablePromise';
import { OpenAPI } from '@/client-side.Commons/dataLayer/open-api/core/OpenAPI';
import { request as __request } from '@/client-side.Commons/dataLayer/open-api/core/request';
export class TranslationsService {
    /**
     * @returns LanguageDto OK
     * @throws ApiError
     */
    public static getApiLanguages(): CancelablePromise<Array<LanguageDto>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/languages',
        });
    }
    /**
     * @param lang
     * @param since
     * @returns TranslationTableDto OK
     * @throws ApiError
     */
    public static getApiTranslations(
        lang: string,
        since?: number,
    ): CancelablePromise<TranslationTableDto> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/translations/{lang}',
            path: {
                'lang': lang,
            },
            query: {
                'since': since,
            },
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
    public static postApiTranslationsReport(
        requestBody: ReportUnknownTranslationsDto,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/translations/report',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
}
