import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { ArchiveContactDto } from '@/client-side.Commons/dataLayer/open-api/models/ArchiveContactDto';
import type { ContactStructureDto } from '@/client-side.Commons/dataLayer/open-api/models/ContactStructureDto';
import type { SaveContactStructureDto } from '@/client-side.Commons/dataLayer/open-api/models/SaveContactStructureDto';
import type { ContactCompanyDto } from '@/client-side.Commons/dataLayer/open-api/models/ContactCompanyDto';
import type { ContactDuplicateDto } from '@/client-side.Commons/dataLayer/open-api/models/ContactDuplicateDto';
import type { ContactImportResultDto } from '@/client-side.Commons/dataLayer/open-api/models/ContactImportResultDto';
import type { ContactImportRowDto } from '@/client-side.Commons/dataLayer/open-api/models/ContactImportRowDto';
import type { FindContactDuplicateDto } from '@/client-side.Commons/dataLayer/open-api/models/FindContactDuplicateDto';
import type { SaveContactWithActivityDto } from '@/client-side.Commons/dataLayer/open-api/models/SaveContactWithActivityDto';
import type { ContactCompanyRowDto } from '@/client-side.Commons/dataLayer/open-api/models/ContactCompanyRowDto';
import type { ContactLookupsDto } from '@/client-side.Commons/dataLayer/open-api/models/ContactLookupsDto';
import type { ContactMessageResultDto } from '@/client-side.Commons/dataLayer/open-api/models/ContactMessageResultDto';
import type { SendContactMessageDto } from '@/client-side.Commons/dataLayer/open-api/models/SendContactMessageDto';
import type { ContactPersonDto } from '@/client-side.Commons/dataLayer/open-api/models/ContactPersonDto';
import type { ContactPersonRowDto } from '@/client-side.Commons/dataLayer/open-api/models/ContactPersonRowDto';
import type { PatchContactPersonDto } from '@/client-side.Commons/dataLayer/open-api/models/PatchContactPersonDto';
import type { SaveContactCompanyDto } from '@/client-side.Commons/dataLayer/open-api/models/SaveContactCompanyDto';
import type { SaveContactPersonDto } from '@/client-side.Commons/dataLayer/open-api/models/SaveContactPersonDto';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { CompanyExportDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyExportDto';
import type { CompanyFilterOptionsDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyFilterOptionsDto';
import type { CompanyPageDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyPageDto';
import type { CompanySummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanySummaryDto';

// api-server's ContactsController (/api/contacts): the companies and people the caller's company keeps as contacts, plus its own company
// and colleagues. Types are generated from the OpenAPI. Not restricted by role yet.
// Errors are ProblemDetails { title, detail }: 400 bad input, 403 a rule says no (for example only the owner user can share a private
// contact), 404 not found (or private to another user).
const contacts = APP_CONFIG.BASE_API_URL + 'contacts';

// The lists are small and everything is linked (a new person changes a company's contact count and primary contact), so every
// mutation refetches every list and detail. Lookups are stable and never invalidated.
const ALL_TAG = { type: 'Contacts', id: 'ALL' } as const;
const LOOKUPS_TAG = { type: 'Contacts', id: 'LOOKUPS' } as const;

/** The filters of the Companies page (the caller's own company is never in it). */
export interface CompanyFilter {
  Search?: string;
  Type?: number;
  /** 1 Active, 13 Suspended, 14 Archived. */
  Status?: number;
  Revenue?: 'lt10' | '10to25' | 'gt25';
  City?: string;
  State?: string;
}
export interface CompanySort extends CompanyFilter {
  Sort?: 'name' | 'contact' | 'city' | 'vehicles' | 'employees' | 'revenue' | 'status';
  Descending?: boolean;
}

export const contactsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Types, lead sources, payment terms, and the members of the caller's company (account managers).
    getContactLookups: builder.query<ContactLookupsDto, void>({
      query: () => `${contacts}/lookups`,
      providesTags: [LOOKUPS_TAG],
    }),

    // The caller's own company and the company contacts they can see.
    getContactCompanies: builder.query<ContactCompanyRowDto[], void>({
      query: () => `${contacts}/companies`,
      providesTags: [ALL_TAG],
    }),

    // The Companies page: one page of rows, the figures over all matching rows, the places to filter by, and the export.
    getCompanyPage: builder.query<CompanyPageDto, CompanySort & { Page: number; PageSize: 25 | 50 | 100 }>({
      query: (params) => ({ url: `${contacts}/companies/page`, params }),
      providesTags: [ALL_TAG],
    }),

    getCompanySummary: builder.query<CompanySummaryDto, CompanyFilter>({
      query: (params) => ({ url: `${contacts}/companies/summary`, params }),
      providesTags: [ALL_TAG],
    }),

    getCompanyFilterOptions: builder.query<CompanyFilterOptionsDto, void>({
      query: () => `${contacts}/companies/filter-options`,
      providesTags: [ALL_TAG],
    }),

    getCompanyExport: builder.query<CompanyExportDto, CompanySort>({
      query: (params) => ({ url: `${contacts}/companies/export`, params }),
      keepUnusedDataFor: 0,
    }),

    getContactCompany: builder.query<ContactCompanyDto, number>({
      query: (id) => `${contacts}/companies/${id}`,
      providesTags: [ALL_TAG],
    }),

    // 201 with the new company. 400 for bad input.
    createContactCompany: builder.mutation<ContactCompanyDto, SaveContactCompanyDto>({
      query: (body) => ({ url: `${contacts}/companies`, method: 'POST', body }),
      invalidatesTags: [ALL_TAG],
    }),

    // Replaces the company's info: the whole form is sent (a field left out is cleared).
    updateContactCompany: builder.mutation<ContactCompanyDto, { id: number; body: SaveContactCompanyDto }>({
      query: ({ id, body }) => ({ url: `${contacts}/companies/${id}`, method: 'PUT', body }),
      invalidatesTags: [ALL_TAG],
    }),

    // All places of a company, one under another, with the people the caller sees at each.
    getContactStructure: builder.query<ContactStructureDto, number>({
      query: (id) => `${contacts}/companies/${id}/structure`,
      providesTags: [ALL_TAG],
    }),

    // Replaces the places. 409 when they changed since they were read.
    saveContactStructure: builder.mutation<ContactStructureDto, { id: number; body: SaveContactStructureDto }>({
      query: ({ id, body }) => ({ url: `${contacts}/companies/${id}/structure`, method: 'PUT', body }),
      // A repeated save would find its own first write and answer 409.
      extraOptions: { retryCondition: () => false },
      invalidatesTags: [ALL_TAG],
    }),

    // Colleagues (members of the caller's company) and the contact people they can see, archived ones included (StatusId 14).
    getContactPeople: builder.query<ContactPersonRowDto[], void>({
      query: () => `${contacts}/people`,
      providesTags: [ALL_TAG],
    }),

    getContactPerson: builder.query<ContactPersonDto, number>({
      query: (id) => `${contacts}/people/${id}`,
      providesTags: [ALL_TAG],
    }),

    // 201 with the new person. With NewCompany the company is made first.
    createContactPerson: builder.mutation<ContactPersonDto, SaveContactPersonDto>({
      query: (body) => ({ url: `${contacts}/people`, method: 'POST', body }),
      invalidatesTags: [ALL_TAG],
    }),

    // 200: how many were added and why the other lines were not. [Idempotent]: one key per file, resent until the server has answered for it.
    importContactPeople: builder.mutation<ContactImportResultDto, { rows: ContactImportRowDto[]; key: string }>({
      query: ({ rows, key }) => ({ url: `${contacts}/people/import`, method: 'POST', body: { Rows: rows }, headers: { 'Idempotency-Key': key }, timeout: 60 * 1000 }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: [ALL_TAG],
    }),

    // 200: the visible person with this email or phone, or an empty answer. A POST so that no email gets into a URL; it changes nothing.
    findContactDuplicate: builder.mutation<ContactDuplicateDto, FindContactDuplicateDto>({
      query: (body) => ({ url: `${contacts}/people/find-duplicate`, method: 'POST', body }),
    }),

    // 201: the person and their first activity, saved together or not at all. [Idempotent].
    createContactPersonWithActivity: builder.mutation<ContactPersonDto, { body: SaveContactWithActivityDto; key: string }>({
      query: ({ body, key }) => ({ url: `${contacts}/people/with-activity`, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: [ALL_TAG, { type: 'Activities', id: 'ALL' }],
    }),

    // Replaces the person's info (whole form). 404 for a colleague: they are managed in User Management.
    updateContactPerson: builder.mutation<ContactPersonDto, { id: number; body: SaveContactPersonDto }>({
      query: ({ id, body }) => ({ url: `${contacts}/people/${id}`, method: 'PUT', body }),
      invalidatesTags: [ALL_TAG],
    }),

    // Changes only the fields that are sent: the contact type, active flag and whether the person is the company's primary contact. 404 for a colleague.
    patchContactPerson: builder.mutation<ContactPersonDto, { id: number; body: PatchContactPersonDto }>({
      query: ({ id, body }) => ({ url: `${contacts}/people/${id}`, method: 'PATCH', body }),
      invalidatesTags: [ALL_TAG],
    }),

    // Emails the person (replies go to the caller) and logs a Message activity: the activity lists refetch too.
    sendContactMessage: builder.mutation<ContactMessageResultDto, { id: number; body: SendContactMessageDto }>({
      query: ({ id, body }) => ({ url: `${contacts}/people/${id}/message`, method: 'POST', body }),
      // A repeated request would send the email again.
      extraOptions: { retryCondition: () => false },
      invalidatesTags: [{ type: 'Activities', id: 'ALL' }, { type: 'Messages', id: 'ALL' }],
    }),

    // A contact needs a reason; a colleague takes none.
    archiveContactPerson: builder.mutation<ContactPersonDto, { id: number; body?: ArchiveContactDto }>({
      query: ({ id, body }) => ({ url: `${contacts}/people/${id}/archive`, method: 'POST', body }),
      invalidatesTags: [ALL_TAG],
    }),

    // Suspend (reversible) and resume; archive is final. A colleague's membership of the caller's company changes, a contact's user status.
    suspendContactPerson: builder.mutation<ContactPersonDto, number>({
      query: (id) => ({ url: `${contacts}/people/${id}/suspend`, method: 'POST' }),
      invalidatesTags: [ALL_TAG],
    }),

    resumeContactPerson: builder.mutation<ContactPersonDto, number>({
      query: (id) => ({ url: `${contacts}/people/${id}/resume`, method: 'POST' }),
      invalidatesTags: [ALL_TAG],
    }),
  }),
});

export const {
  useGetContactLookupsQuery,
  useGetContactCompaniesQuery,
  useGetContactCompanyQuery,
  useLazyGetContactCompanyQuery,
  useGetCompanyPageQuery,
  useGetCompanySummaryQuery,
  useGetCompanyFilterOptionsQuery,
  useLazyGetCompanyExportQuery,
  useCreateContactCompanyMutation,
  useUpdateContactCompanyMutation,
  useGetContactStructureQuery,
  useSaveContactStructureMutation,
  useGetContactPeopleQuery,
  useGetContactPersonQuery,
  useCreateContactPersonMutation,
  useImportContactPeopleMutation,
  useFindContactDuplicateMutation,
  useCreateContactPersonWithActivityMutation,
  useUpdateContactPersonMutation,
  usePatchContactPersonMutation,
  useSendContactMessageMutation,
  useArchiveContactPersonMutation,
  useSuspendContactPersonMutation,
  useResumeContactPersonMutation,
} = contactsApi;
