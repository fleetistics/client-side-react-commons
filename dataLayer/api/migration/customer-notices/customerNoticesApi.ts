import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { CustomerNoticeCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/CustomerNoticeCreateDto';
import type { CustomerNoticeDto } from '@/client-side.Commons/dataLayer/open-api/models/CustomerNoticeDto';
import type { CustomerNoticePageDto } from '@/client-side.Commons/dataLayer/open-api/models/CustomerNoticePageDto';
import type { CustomerNoticeRecipientDto } from '@/client-side.Commons/dataLayer/open-api/models/CustomerNoticeRecipientDto';
import type { CustomerNoticeRecipientPageDto } from '@/client-side.Commons/dataLayer/open-api/models/CustomerNoticeRecipientPageDto';
import type { CustomerNoticeRowDto } from '@/client-side.Commons/dataLayer/open-api/models/CustomerNoticeRowDto';
import type { CustomerNoticeSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/CustomerNoticeSummaryDto';
import type { CustomerNoticeTemplateDto } from '@/client-side.Commons/dataLayer/open-api/models/CustomerNoticeTemplateDto';
import type { CustomerNoticeTemplateSaveDto } from '@/client-side.Commons/dataLayer/open-api/models/CustomerNoticeTemplateSaveDto';
import type { NoticeAudienceDto } from '@/client-side.Commons/dataLayer/open-api/models/NoticeAudienceDto';
import type { NoticeAudienceRequestDto } from '@/client-side.Commons/dataLayer/open-api/models/NoticeAudienceRequestDto';
import type { NoticeCompanyDto } from '@/client-side.Commons/dataLayer/open-api/models/NoticeCompanyDto';
import type { NoticeRoleDto } from '@/client-side.Commons/dataLayer/open-api/models/NoticeRoleDto';

// api-server's CustomerNoticesController (/api/customer-notices): notices of the operator to its customers.
// Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.<field>); 403 NotSiteOwner (every endpoint); 404 NoticeNotFound, TemplateNotFound;
//   409 AudienceChanged (companies, people, withEmail), NoticeEnded, TemplateNameTaken, TemplateChanged; 503 EmailNotAvailable.
// EndDate, LiftedDate and CreationDate are unix seconds; the EndDate that is sent is a day, "YYYY-MM-DD".
const base = APP_CONFIG.BASE_API_URL + 'customer-notices';

export type {
  CustomerNoticeCreateDto, CustomerNoticeDto, CustomerNoticePageDto, CustomerNoticeRecipientDto, CustomerNoticeRecipientPageDto, CustomerNoticeRowDto,
  CustomerNoticeSummaryDto, CustomerNoticeTemplateDto, CustomerNoticeTemplateSaveDto, NoticeAudienceDto, NoticeAudienceRequestDto, NoticeCompanyDto, NoticeRoleDto,
};

export type CustomerNoticeQuery = { search?: string; statusId?: number; window?: boolean; page: number };

const STAFF = { type: 'Notifications', id: 'STAFF' } as const;
const once = { retryCondition: () => false };

export const customerNoticesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getNoticeCompanies: builder.query<NoticeCompanyDto[], { search?: string }>({
      query: (params) => ({ url: `${base}/companies`, params }),
    }),
    getNoticeRoles: builder.query<NoticeRoleDto[], { companyId?: number }>({
      query: (params) => ({ url: `${base}/roles`, params }),
    }),
    // A POST that only counts, so it is a query.
    getNoticeAudience: builder.query<NoticeAudienceDto, NoticeAudienceRequestDto>({
      query: (body) => ({ url: `${base}/audience`, method: 'POST', body }),
      keepUnusedDataFor: 0,
    }),
    getCustomerNotices: builder.query<CustomerNoticePageDto, CustomerNoticeQuery>({
      query: (params) => ({ url: base, params }),
      providesTags: [STAFF],
    }),
    getCustomerNoticeSummary: builder.query<CustomerNoticeSummaryDto, void>({
      query: () => ({ url: `${base}/summary` }),
      providesTags: [STAFF],
    }),
    getCustomerNotice: builder.query<CustomerNoticeDto, number>({
      query: (id) => ({ url: `${base}/${id}` }),
      providesTags: [STAFF],
    }),
    getCustomerNoticeRecipients: builder.query<CustomerNoticeRecipientPageDto, { id: number; search?: string; emailStatusId?: number; page: number }>({
      query: ({ id, ...params }) => ({ url: `${base}/${id}/recipients`, params }),
      providesTags: [STAFF],
    }),
    // 200: the notice, also the one already sent with this RequestKey.
    sendCustomerNotice: builder.mutation<CustomerNoticeDto, CustomerNoticeCreateDto>({
      query: (body) => ({ url: base, method: 'POST', body, timeout: 60000 }),
      extraOptions: once,
      invalidatesTags: [STAFF],
    }),
    liftCustomerNotice: builder.mutation<CustomerNoticeDto, number>({
      query: (id) => ({ url: `${base}/${id}/lift`, method: 'POST' }),
      extraOptions: once,
      invalidatesTags: [STAFF],
    }),
    getNoticeTemplates: builder.query<CustomerNoticeTemplateDto[], void>({
      query: () => ({ url: `${base}/templates` }),
      providesTags: [{ type: 'Notifications', id: 'TEMPLATES' }],
    }),
    // Without an id: a new template.
    saveNoticeTemplate: builder.mutation<CustomerNoticeTemplateDto, CustomerNoticeTemplateSaveDto & { id?: number }>({
      query: ({ id, ...body }) => ({ url: id ? `${base}/templates/${id}` : `${base}/templates`, method: id ? 'PUT' : 'POST', body }),
      extraOptions: once,
      // Also after an error, so a refused change shows what is there now.
      invalidatesTags: [{ type: 'Notifications', id: 'TEMPLATES' }],
    }),
    deleteNoticeTemplate: builder.mutation<void, number>({
      query: (id) => ({ url: `${base}/templates/${id}`, method: 'DELETE' }),
      extraOptions: once,
      invalidatesTags: [{ type: 'Notifications', id: 'TEMPLATES' }],
    }),
  }),
});

export const {
  useGetNoticeCompaniesQuery, useGetNoticeRolesQuery, useLazyGetNoticeAudienceQuery, useGetCustomerNoticesQuery, useGetCustomerNoticeSummaryQuery,
  useGetCustomerNoticeQuery, useGetCustomerNoticeRecipientsQuery, useSendCustomerNoticeMutation, useLiftCustomerNoticeMutation, useGetNoticeTemplatesQuery,
  useSaveNoticeTemplateMutation, useDeleteNoticeTemplateMutation,
} = customerNoticesApi;
