/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { IFormFile } from '@/client-side.Commons/dataLayer/open-api/models/IFormFile';
import type { UploadedMediaDto } from '@/client-side.Commons/dataLayer/open-api/models/UploadedMediaDto';
import type { CancelablePromise } from '@/client-side.Commons/dataLayer/open-api/core/CancelablePromise';
import { OpenAPI } from '@/client-side.Commons/dataLayer/open-api/core/OpenAPI';
import { request as __request } from '@/client-side.Commons/dataLayer/open-api/core/request';
export class MediaService {
    /**
     * @param formData
     * @returns UploadedMediaDto OK
     * @throws ApiError
     */
    public static postApiMediaUpload(
        formData: {
            File?: IFormFile;
            OriginalFileName?: string;
            MediaType?: number;
            Guid?: string;
        },
    ): CancelablePromise<UploadedMediaDto> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/media/upload',
            formData: formData,
            mediaType: 'multipart/form-data',
            errors: {
                400: `Bad Request`,
            },
        });
    }
}
