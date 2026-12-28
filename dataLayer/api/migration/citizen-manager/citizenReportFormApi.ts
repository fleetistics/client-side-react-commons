import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { CitizenReportFormDto } from '@/client-side.Commons/dataLayer/open-api/models/CitizenReportFormDto';
import type { CitizenReportFormSaveDto } from '@/client-side.Commons/dataLayer/open-api/models/CitizenReportFormSaveDto';

export type { CitizenReportFormDto, CitizenReportFormSaveDto };

// api-server's CitizenReportFormController (/api/citizen-manager/report-form). Errors: 400 ValidationFailed (errors.<field>),
// 404 ReportFormNotFound, 409 ReportFormChanged.
const base = APP_CONFIG.BASE_API_URL + 'citizen-manager/report-form';
const once = { retryCondition: () => false };

export const citizenReportFormApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCitizenReportForm: builder.query<CitizenReportFormDto, void>({ query: () => ({ url: base }), providesTags: ['CitizenReportForm'] }),
    saveCitizenReportForm: builder.mutation<CitizenReportFormDto, CitizenReportFormSaveDto>({
      query: (body) => ({ url: base, method: 'PUT', body }),
      extraOptions: once,
      invalidatesTags: ['CitizenReportForm'],
    }),
    // A new link; the old one stops at once.
    newCitizenReportLink: builder.mutation<CitizenReportFormDto, { Version?: string }>({
      query: (body) => ({ url: `${base}/link`, method: 'POST', body }),
      extraOptions: once,
      invalidatesTags: ['CitizenReportForm'],
    }),
  }),
});

export const { useGetCitizenReportFormQuery, useSaveCitizenReportFormMutation, useNewCitizenReportLinkMutation } = citizenReportFormApi;
