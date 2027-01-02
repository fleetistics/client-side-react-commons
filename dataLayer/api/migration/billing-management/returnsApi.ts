import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { OrderReturnsDto } from '@/client-side.Commons/dataLayer/open-api/models/OrderReturnsDto';
import type { ReturnDto } from '@/client-side.Commons/dataLayer/open-api/models/ReturnDto';
import type { ReturnListDto } from '@/client-side.Commons/dataLayer/open-api/models/ReturnListDto';
import type { ReturnOptionDto } from '@/client-side.Commons/dataLayer/open-api/models/ReturnOptionDto';
import type { ReturnKindDto } from '@/client-side.Commons/dataLayer/open-api/models/ReturnKindDto';
import type { ReturnEventDto } from '@/client-side.Commons/dataLayer/open-api/models/ReturnEventDto';
import type { ReturnCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/ReturnCreateDto';
import type { ReturnStepDto } from '@/client-side.Commons/dataLayer/open-api/models/ReturnStepDto';
import type { ReturnApproveDto } from '@/client-side.Commons/dataLayer/open-api/models/ReturnApproveDto';
import type { ReturnReasonDto } from '@/client-side.Commons/dataLayer/open-api/models/ReturnReasonDto';
import type { ReturnTrackingDto } from '@/client-side.Commons/dataLayer/open-api/models/ReturnTrackingDto';
import type { ReturnReceiveDto } from '@/client-side.Commons/dataLayer/open-api/models/ReturnReceiveDto';
import type { ReturnSettlementDto } from '@/client-side.Commons/dataLayer/open-api/models/ReturnSettlementDto';
import type { ReturnSettleDto } from '@/client-side.Commons/dataLayer/open-api/models/ReturnSettleDto';
import type { SalesReminderDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesReminderDto';

// api-server's ReturnsController and the quote reminder of SalesOrdersController.
// Errors are ProblemDetails (code in brackets): 400 ValidationFailed (errors.<Field>); 404 OrderNotFound, ReturnNotFound, QuoteNotFound;
//   409 ReturnChanged, InvoiceNotIssued, StockRefused, QuoteStatusChanged, CannotSend (the reason is the message).
const sales = APP_CONFIG.BASE_API_URL + 'billing/sales';
const purchases = APP_CONFIG.BASE_API_URL + 'billing/purchases';

export type {
  OrderReturnsDto, ReturnDto, ReturnListDto, ReturnOptionDto, ReturnKindDto, ReturnEventDto, ReturnCreateDto, ReturnStepDto, ReturnApproveDto, ReturnReasonDto, ReturnTrackingDto, ReturnReceiveDto, ReturnSettlementDto, ReturnSettleDto, SalesReminderDto,
};

export type ReturnSide = 'sales' | 'purchases';
const root = (side: ReturnSide) => (side === 'sales' ? sales : purchases);

const once = { retryCondition: () => false };
// Also after an error: the change may have arrived although the answer did not.
const writes = () => ['BillingSales' as const, { type: 'Orders' as const, id: 'LIST' }, 'Invoices' as const];
const put = (url: string, body: unknown) => ({ url, method: 'PUT', body });
const post = (url: string, body: unknown, key?: string) => ({ url, method: 'POST', body, headers: key ? { 'Idempotency-Key': key } : undefined });

type Step<T> = { id: number; body: T };

export const returnsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getOrderReturns: builder.query<OrderReturnsDto, { side: ReturnSide; orderId: number }>({
      query: ({ side, orderId }) => ({ url: `${root(side)}/orders/${orderId}/returns` }),
      providesTags: ['BillingSales', 'Invoices'],
      extraOptions: once,
    }),
    getOpenReturns: builder.query<ReturnListDto, void>({
      query: () => ({ url: `${sales}/returns` }),
      providesTags: ['BillingSales'],
    }),
    createReturn: builder.mutation<OrderReturnsDto, { side: ReturnSide; orderId: number; body: ReturnCreateDto; key: string }>({
      query: ({ side, orderId, body, key }) => post(`${root(side)}/orders/${orderId}/returns`, body, key),
      extraOptions: once,
      invalidatesTags: writes,
    }),
    withdrawReturn: builder.mutation<OrderReturnsDto, { side: ReturnSide; id: number; body: ReturnStepDto }>({
      query: ({ side, id, body }) => post(`${root(side)}/returns/${id}/withdraw`, body),
      extraOptions: once,
      invalidatesTags: writes,
    }),
    trackReturn: builder.mutation<OrderReturnsDto, { side: ReturnSide; id: number; body: ReturnTrackingDto }>({
      query: ({ side, id, body }) => put(`${root(side)}/returns/${id}/tracking`, body),
      extraOptions: once,
      invalidatesTags: writes,
    }),
    approveReturn: builder.mutation<OrderReturnsDto, Step<ReturnApproveDto>>({
      query: ({ id, body }) => put(`${sales}/returns/${id}/approve`, body),
      extraOptions: once,
      invalidatesTags: writes,
    }),
    refuseReturn: builder.mutation<OrderReturnsDto, Step<ReturnReasonDto>>({
      query: ({ id, body }) => put(`${sales}/returns/${id}/refuse`, body),
      extraOptions: once,
      invalidatesTags: writes,
    }),
    receiveReturn: builder.mutation<OrderReturnsDto, Step<ReturnReceiveDto>>({
      query: ({ id, body }) => put(`${sales}/returns/${id}/receive`, body),
      extraOptions: once,
      invalidatesTags: writes,
    }),
    sendReturnReplacement: builder.mutation<OrderReturnsDto, Step<ReturnTrackingDto>>({
      query: ({ id, body }) => put(`${sales}/returns/${id}/replacement`, body),
      extraOptions: once,
      invalidatesTags: writes,
    }),
    rejectReturn: builder.mutation<OrderReturnsDto, Step<ReturnReasonDto>>({
      query: ({ id, body }) => put(`${sales}/returns/${id}/reject`, body),
      extraOptions: once,
      invalidatesTags: writes,
    }),
    getReturnSettlement: builder.query<ReturnSettlementDto, { id: number; fee?: number }>({
      query: ({ id, fee }) => ({ url: `${sales}/returns/${id}/settlement`, params: fee === undefined ? undefined : { fee } }),
      providesTags: ['BillingSales', 'Invoices'],
      extraOptions: once,
      keepUnusedDataFor: 0,
    }),
    // [Idempotent]. Records only: no money is sent.
    settleReturn: builder.mutation<OrderReturnsDto, { id: number; body: ReturnSettleDto; key: string }>({
      query: ({ id, body, key }) => post(`${sales}/returns/${id}/settle`, body, key),
      extraOptions: once,
      invalidatesTags: writes,
    }),
    // [Idempotent]. One email a day at most.
    remindQuote: builder.mutation<SalesReminderDto, { id: number; key: string }>({
      query: ({ id, key }) => post(`${sales}/quotes/${id}/remind`, undefined, key),
      extraOptions: once,
      invalidatesTags: ['BillingSales'],
    }),
  }),
});

export const {
  useGetOrderReturnsQuery, useGetOpenReturnsQuery, useCreateReturnMutation, useWithdrawReturnMutation, useTrackReturnMutation, useApproveReturnMutation, useRefuseReturnMutation,
  useReceiveReturnMutation, useSendReturnReplacementMutation, useRejectReturnMutation, useGetReturnSettlementQuery, useSettleReturnMutation, useRemindQuoteMutation,
} = returnsApi;
