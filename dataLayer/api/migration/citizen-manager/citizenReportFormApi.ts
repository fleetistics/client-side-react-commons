import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { CitizenReportFormDto } from '@/client-side.Commons/dataLayer/open-api/models/CitizenReportFormDto';
import type { CitizenReportFormSaveDto } from '@/client-side.Commons/dataLayer/open-api/models/CitizenReportFormSaveDto';

export type { CitizenReportFormDto, CitizenReportFormSaveDto };

// api-server's CitizenReportFormController (/api/citizen-manager/report-form). Errors: 400 ValidationFailed (errors.<field>),
// 404 ReportFormNotFound, 409 ReportFormChanged.
const base = APP_CONFIG.BASE_API_URL + 'citizen-manager/report-form';
const once = { retryCondition: () => false };

/** A version is a number that only grows. */
const versionOf = (value: CitizenReportFormDto) => BigInt(value.Version || '0');

export const citizenReportFormApi = apiSlice.injectEndpoints({
  endpoints: (builder) => {
    /**
     * A change answers with the whole form. It goes into the cache at once, before the page drops what was typed; a read that is still under way may be
     * from before, so the answer is checked again when it has arrived. After an error the form is read again.
     */
    const keepAnswer = async (
      _: unknown,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      { dispatch, queryFulfilled }: { dispatch: any; queryFulfilled: PromiseLike<{ data: CitizenReportFormDto }> },
    ) => {
      try {
        const { data } = await queryFulfilled;
        const older = dispatch(citizenReportFormApi.util.getRunningQueryThunk('getCitizenReportForm', undefined));
        const keep = () => dispatch(citizenReportFormApi.util.updateQueryData('getCitizenReportForm', undefined,
          (current) => (versionOf(current) > versionOf(data) ? current : data)));
        keep();
        if (older) {
          await older;
          keep();
        }
      } catch {
        dispatch(citizenReportFormApi.util.invalidateTags(['CitizenReportForm']));
      }
    };

    return {
      getCitizenReportForm: builder.query<CitizenReportFormDto, void>({ query: () => ({ url: base }), providesTags: ['CitizenReportForm'] }),
      saveCitizenReportForm: builder.mutation<CitizenReportFormDto, CitizenReportFormSaveDto>({
        query: (body) => ({ url: base, method: 'PUT', body }),
        extraOptions: once,
        onQueryStarted: keepAnswer,
      }),
      // A new link; the old one stops at once.
      newCitizenReportLink: builder.mutation<CitizenReportFormDto, { Version?: string }>({
        query: (body) => ({ url: `${base}/link`, method: 'POST', body }),
        extraOptions: once,
        onQueryStarted: keepAnswer,
      }),
    };
  },
});

export const { useGetCitizenReportFormQuery, useSaveCitizenReportFormMutation, useNewCitizenReportLinkMutation } = citizenReportFormApi;
