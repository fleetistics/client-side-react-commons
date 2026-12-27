import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { FieldAppCatalogueDto } from '@/client-side.Commons/dataLayer/open-api/models/FieldAppCatalogueDto';
import type { FieldAppEffectiveDto } from '@/client-side.Commons/dataLayer/open-api/models/FieldAppEffectiveDto';
import type { FieldAppLimitDto } from '@/client-side.Commons/dataLayer/open-api/models/FieldAppLimitDto';
import type { FieldAppMemberDto } from '@/client-side.Commons/dataLayer/open-api/models/FieldAppMemberDto';
import type { FieldAppPreviewDto } from '@/client-side.Commons/dataLayer/open-api/models/FieldAppPreviewDto';
import type { FieldAppPreviewRequestDto } from '@/client-side.Commons/dataLayer/open-api/models/FieldAppPreviewRequestDto';
import type { FieldAppSaveSettingsDto } from '@/client-side.Commons/dataLayer/open-api/models/FieldAppSaveSettingsDto';
import type { FieldAppSettingsDto } from '@/client-side.Commons/dataLayer/open-api/models/FieldAppSettingsDto';
import type { FieldAppSettingsPageDto } from '@/client-side.Commons/dataLayer/open-api/models/FieldAppSettingsPageDto';
import type { FieldAppTileDto } from '@/client-side.Commons/dataLayer/open-api/models/FieldAppTileDto';

export type {
  FieldAppCatalogueDto, FieldAppEffectiveDto, FieldAppLimitDto, FieldAppMemberDto, FieldAppPreviewDto, FieldAppPreviewRequestDto, FieldAppSaveSettingsDto,
  FieldAppSettingsDto, FieldAppSettingsPageDto, FieldAppTileDto,
};

// api-server's FieldAppSettingsController (/api/field-app/settings): what the company's field app shows and allows.
// Errors: 400 ValidationFailed (errors.<field>), 409 SettingsChanged.
const base = APP_CONFIG.BASE_API_URL + 'field-app/settings';

export const fieldAppSettingsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getFieldAppSettings: builder.query<FieldAppSettingsPageDto, void>({
      query: () => base,
      providesTags: ['FieldAppSettings'],
    }),
    saveFieldAppSettings: builder.mutation<FieldAppSettingsPageDto, FieldAppSaveSettingsDto>({
      query: (body) => ({ url: base, method: 'PUT', body }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(fieldAppSettingsApi.util.updateQueryData('getFieldAppSettings', undefined, () => data));
        } catch {
          // Somebody else may have saved: read what is stored now. The page keeps what the user changed.
          dispatch(fieldAppSettingsApi.util.invalidateTags(['FieldAppSettings']));
        }
      },
    }),
    restoreFieldAppSettings: builder.mutation<FieldAppSettingsPageDto, number>({
      query: (BaseNumber) => ({ url: `${base}/restore`, method: 'POST', body: { BaseNumber } }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(fieldAppSettingsApi.util.updateQueryData('getFieldAppSettings', undefined, () => data));
        } catch {
          dispatch(fieldAppSettingsApi.util.invalidateTags(['FieldAppSettings']));
        }
      },
    }),
    // A query although it is a POST: it stores nothing, and a late answer then never replaces the answer to a later request.
    getFieldAppPreview: builder.query<FieldAppPreviewDto, FieldAppPreviewRequestDto>({
      query: (body) => ({ url: `${base}/preview`, method: 'POST', body }),
      keepUnusedDataFor: 0,
    }),
  }),
});

export const {
  useGetFieldAppSettingsQuery,
  useSaveFieldAppSettingsMutation,
  useRestoreFieldAppSettingsMutation,
  useGetFieldAppPreviewQuery,
} = fieldAppSettingsApi;
