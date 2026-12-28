import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { AssemblyDto } from '@/client-side.Commons/dataLayer/open-api/models/AssemblyDto';
import type { AssemblyPageDto } from '@/client-side.Commons/dataLayer/open-api/models/AssemblyPageDto';
import type { AssemblyPartDto } from '@/client-side.Commons/dataLayer/open-api/models/AssemblyPartDto';
import type { AssemblyPartWriteDto } from '@/client-side.Commons/dataLayer/open-api/models/AssemblyPartWriteDto';
import type { CheckoutDto } from '@/client-side.Commons/dataLayer/open-api/models/CheckoutDto';
import type { CheckoutItemOptionDto } from '@/client-side.Commons/dataLayer/open-api/models/CheckoutItemOptionDto';
import type { CheckoutPageDto } from '@/client-side.Commons/dataLayer/open-api/models/CheckoutPageDto';
import type { CheckoutLastReminderDto } from '@/client-side.Commons/dataLayer/open-api/models/CheckoutLastReminderDto';
import type { CheckoutPartDto } from '@/client-side.Commons/dataLayer/open-api/models/CheckoutPartDto';
import type { CheckoutPersonDto } from '@/client-side.Commons/dataLayer/open-api/models/CheckoutPersonDto';
import type { CheckoutReminderDto } from '@/client-side.Commons/dataLayer/open-api/models/CheckoutReminderDto';
import type { CheckoutRemindResultDto } from '@/client-side.Commons/dataLayer/open-api/models/CheckoutRemindResultDto';
import type { CheckoutRowDto } from '@/client-side.Commons/dataLayer/open-api/models/CheckoutRowDto';
import type { CheckoutSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/CheckoutSummaryDto';
import type { CreateAssemblyDto } from '@/client-side.Commons/dataLayer/open-api/models/CreateAssemblyDto';
import type { CreateAssemblyResultDto } from '@/client-side.Commons/dataLayer/open-api/models/CreateAssemblyResultDto';
import type { CreateCheckoutDto } from '@/client-side.Commons/dataLayer/open-api/models/CreateCheckoutDto';
import type { CreateCheckoutResultDto } from '@/client-side.Commons/dataLayer/open-api/models/CreateCheckoutResultDto';
import type { ReturnCheckoutDto } from '@/client-side.Commons/dataLayer/open-api/models/ReturnCheckoutDto';
import type { UpdateAssemblyDto } from '@/client-side.Commons/dataLayer/open-api/models/UpdateAssemblyDto';

// api-server's CheckoutsController and AssembliesController (/api/inventory): who has which item, and the kits, for any signed-in user.
// Errors are ProblemDetails (code in brackets): 400 ValidationFailed (errors.<field>); 404 CheckoutNotFound, StockItemNotFound, AssemblyNotFound;
// 409 NotEnoughStock (the message names the item), ItemNotAdjustable, AssemblyChanged, AssemblyArchived, AssemblyCodeTaken, AlreadyReturned, PersonLeft.
// Dates of a check-out are days as "yyyy-MM-dd", judged by the company's day (`Today`); times are unix seconds.
const base = APP_CONFIG.BASE_API_URL + 'inventory';

export type {
  AssemblyDto,
  AssemblyPageDto,
  AssemblyPartDto,
  AssemblyPartWriteDto,
  CheckoutDto,
  CheckoutItemOptionDto,
  CheckoutLastReminderDto,
  CheckoutPageDto,
  CheckoutPartDto,
  CheckoutPersonDto,
  CheckoutReminderDto,
  CheckoutRemindResultDto,
  CheckoutRowDto,
  CheckoutSummaryDto,
  CreateAssemblyDto,
  CreateAssemblyResultDto,
  CreateCheckoutDto,
  CreateCheckoutResultDto,
  ReturnCheckoutDto,
  UpdateAssemblyDto,
};

export type CheckoutFilter = { status?: string; person?: number; branch?: string; search?: string };

const once = { retryCondition: () => false };

export const checkoutsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 'Stock' on the reads: a stock change can change a branch, a picture or what a kit can be built from.
    getCheckouts: builder.query<CheckoutPageDto, CheckoutFilter & { page: number }>({
      query: (params) => ({ url: `${base}/checkouts`, params }),
      providesTags: ['Checkouts', 'Stock'],
    }),
    getCheckoutSummary: builder.query<CheckoutSummaryDto, void>({ query: () => ({ url: `${base}/checkouts/summary` }), providesTags: ['Checkouts'] }),
    getCheckout: builder.query<CheckoutDto, number>({ query: (id) => ({ url: `${base}/checkouts/${id}` }), providesTags: ['Checkouts', 'Stock'] }),
    getCheckoutPeople: builder.query<CheckoutPersonDto[], void>({ query: () => ({ url: `${base}/checkouts/people` }), providesTags: ['Checkouts'] }),
    getCheckoutItems: builder.query<CheckoutItemOptionDto[], { search?: string }>({
      query: (params) => ({ url: `${base}/checkouts/items`, params }),
      providesTags: ['Stock'],
    }),
    // [Idempotent]: `key` is a GUID sent as the Idempotency-Key header; a repeat after a lost answer sends the same key.
    createCheckout: builder.mutation<CreateCheckoutResultDto, { body: CreateCheckoutDto; key: string }>({
      query: ({ body, key }) => ({ url: `${base}/checkouts`, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      extraOptions: once,
      // Also after an error, so that a refused check-out shows what is there now.
      invalidatesTags: ['Checkouts', 'Assemblies', 'Stock'],
    }),
    returnCheckout: builder.mutation<CheckoutDto, { id: number; body: ReturnCheckoutDto }>({
      query: ({ id, body }) => ({ url: `${base}/checkouts/${id}/return`, method: 'POST', body }),
      extraOptions: once,
      invalidatesTags: ['Checkouts', 'Assemblies', 'Stock'],
    }),
    // [Idempotent]: reminds the person of one check-out now.
    remindCheckout: builder.mutation<CheckoutDto, { id: number; key: string }>({
      query: ({ id, key }) => ({ url: `${base}/checkouts/${id}/remind`, method: 'POST', headers: { 'Idempotency-Key': key } }),
      extraOptions: once,
      invalidatesTags: ['Checkouts'],
    }),
    // [Idempotent]: everyone with a due reminder that was not reminded today.
    remindDueCheckouts: builder.mutation<CheckoutRemindResultDto, { key: string }>({
      query: ({ key }) => ({ url: `${base}/checkouts/remind-due`, method: 'POST', headers: { 'Idempotency-Key': key } }),
      extraOptions: once,
      invalidatesTags: ['Checkouts'],
    }),
    setCheckoutReminder: builder.mutation<CheckoutDto, { id: number; body: CheckoutReminderDto }>({
      query: ({ id, body }) => ({ url: `${base}/checkouts/${id}/reminder`, method: 'PUT', body }),
      extraOptions: once,
      invalidatesTags: ['Checkouts'],
    }),
    getAssemblies: builder.query<AssemblyPageDto, { search?: string; branch?: string; page: number }>({
      query: (params) => ({ url: `${base}/assemblies`, params }),
      providesTags: ['Assemblies', 'Stock'],
    }),
    getAssembly: builder.query<AssemblyDto, number>({ query: (id) => ({ url: `${base}/assemblies/${id}` }), providesTags: ['Assemblies', 'Stock'] }),
    // [Idempotent].
    createAssembly: builder.mutation<CreateAssemblyResultDto, { body: CreateAssemblyDto; key: string }>({
      query: ({ body, key }) => ({ url: `${base}/assemblies`, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      extraOptions: once,
      invalidatesTags: ['Assemblies'],
    }),
    updateAssembly: builder.mutation<AssemblyDto, { id: number; body: UpdateAssemblyDto }>({
      query: ({ id, body }) => ({ url: `${base}/assemblies/${id}`, method: 'PUT', body }),
      extraOptions: once,
      invalidatesTags: ['Assemblies', 'Checkouts'],
    }),
    deleteAssembly: builder.mutation<void, number>({
      query: (id) => ({ url: `${base}/assemblies/${id}`, method: 'DELETE' }),
      extraOptions: once,
      invalidatesTags: ['Assemblies'],
    }),
  }),
});

export const {
  useGetCheckoutsQuery, useGetCheckoutSummaryQuery, useGetCheckoutQuery, useLazyGetCheckoutQuery, useGetCheckoutPeopleQuery, useGetCheckoutItemsQuery,
  useCreateCheckoutMutation, useReturnCheckoutMutation, useGetAssembliesQuery, useGetAssemblyQuery, useCreateAssemblyMutation, useUpdateAssemblyMutation,
  useDeleteAssemblyMutation, useRemindCheckoutMutation, useRemindDueCheckoutsMutation, useSetCheckoutReminderMutation,
} = checkoutsApi;
