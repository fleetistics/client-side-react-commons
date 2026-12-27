import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { InvoiceDto } from '@/client-side.Commons/dataLayer/open-api/models/InvoiceDto';
import type { InvoiceableJobDto } from '@/client-side.Commons/dataLayer/open-api/models/InvoiceableJobDto';
import type { InvoiceableJobListDto } from '@/client-side.Commons/dataLayer/open-api/models/InvoiceableJobListDto';
import type { JobInvoiceLinkDto } from '@/client-side.Commons/dataLayer/open-api/models/JobInvoiceLinkDto';

export type { InvoiceableJobDto, InvoiceableJobListDto, JobInvoiceLinkDto };

// api-server's InvoicesController, the job part (POST /api/jobs/{id}/invoice, GET /api/jobs/invoiceable). The invoices themselves are read and changed
// through invoicesApi. Errors are ProblemDetails (code in brackets): 400 InvalidBuyer, ValidationFailed; 404 JobNotFound; 409 JobStep, JobHasInvoice.
const base = APP_CONFIG.BASE_API_URL + 'jobs';

export const jobInvoicesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getInvoiceableJobs: builder.query<InvoiceableJobListDto, { search?: string }>({ query: (params) => ({ url: `${base}/invoiceable`, params }), providesTags: ['Jobs'] }),
    // [Idempotent]: `key` is a GUID sent as the Idempotency-Key header; a repeat after a lost answer sends the same key and body.
    createJobInvoice: builder.mutation<InvoiceDto, { jobId: number; confirmAnother: boolean; key: string }>({
      query: ({ jobId, confirmAnother, key }) => ({ url: `${base}/${jobId}/invoice`, method: 'POST', body: { ConfirmAnother: confirmAnother }, headers: { 'Idempotency-Key': key } }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: [{ type: 'Invoices', id: 'LIST' }, 'Jobs'],
    }),
  }),
});

export const { useGetInvoiceableJobsQuery, useCreateJobInvoiceMutation } = jobInvoicesApi;
