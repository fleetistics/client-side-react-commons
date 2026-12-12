import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { CompanySettingDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanySettingDto';
import { reloadAppSettingsAsync } from '@/client-side.Commons/dataLayer/api/appSettingsApi';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

// api-server's CompanySettingsController (GET and PUT /api/companies/current/settings): the company defaults (units, timeZone, dateFormat,
// businessHours, taxRate) of the caller's current company. Any member of the company may call; the page itself is shown by the menu rights.
// Values are JSON text (the same format as user settings); the server stores its canonical form.
// Errors are ProblemDetails: 400 UnknownSetting (a name outside the list; the page never sends one), 400 InvalidSettingValue
// (errors.Value has the reason: the page shows it under the field), 400 ValidationFailed (name or value too long). 401 is handled by the shared API layer.
const base = APP_CONFIG.BASE_API_URL + 'companies/current/settings';

const LIST_TAG = { type: 'CompanySettings', id: 'LIST' } as const;

export type CompanySettingPut = { name: string; value: unknown | null };

export const companySettingsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: the company's own rows only (not merged with the global defaults).
    getCompanySettings: builder.query<CompanySettingDto[], void>({
      query: () => ({ url: base }),
      providesTags: [LIST_TAG],
    }),
    // 200: { Name, Value } (Value absent after a removal). value null removes the company value. A repeated request is an idempotent upsert
    // (the shared retry of 5xx and network errors is safe). A saved company default can change what the caller sees, so the caller's merged
    // settings are loaded again.
    putCompanySetting: builder.mutation<CompanySettingDto, CompanySettingPut>({
      query: ({ name, value }) => ({
        url: base,
        method: 'PUT',
        body: { Name: name, Value: value === null ? null : JSON.stringify(value) },
      }),
      invalidatesTags: [LIST_TAG],
      async onQueryStarted(_arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {
          return; // the failure reaches the caller through the mutation result
        }
        try {
          await reloadAppSettingsAsync();
        } catch (error) {
          console.warn('[companySettingsApi] reloading the settings failed', error);
        }
      },
    }),
  }),
});

export const { useGetCompanySettingsQuery, usePutCompanySettingMutation } = companySettingsApi;
