import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { CompanyLedgerDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyLedgerDto';
import type { CompanyOrderPageDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyOrderPageDto';
import type { CompanyPricingDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyPricingDto';
import type { CompanyQuotePageDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyQuotePageDto';
import type { CompanyScheduleDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyScheduleDto';
import type { CompanyWorkPageDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyWorkPageDto';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

// The business side of one company contact (/api/contacts/companies/{id}/...): the caller's company is the seller, the contact company the
// customer. Reads only. `Sources` names what the person can open; not sent, the server returns every source.
const companies = APP_CONFIG.BASE_API_URL + 'contacts/companies';

export interface CompanySources {
  Sources?: string[];
  JobInvoicesOnly?: boolean;
}
export interface CompanyPaging {
  Page: number;
  PageSize: number;
}
export interface CompanyList extends CompanySources, CompanyPaging {
  Search?: string;
  Status?: 'open' | 'active';
  Sort?: 'number' | 'date' | 'expiry' | 'items' | 'amount' | 'status';
  Descending?: boolean;
}

/** Lists are sent as repeated parameters; empty values are left out. */
const withQuery = (url: string, args: object) => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(args)) {
    if (key === 'id') continue;
    for (const v of Array.isArray(value) ? value : [value]) if (v !== undefined && v !== '') params.append(key, String(v));
  }
  return `${url}?${params.toString()}`;
};

// The records are changed in their own windows: their tags refresh these lists.
const QUOTES = [{ type: 'Quotes', id: 'LIST' }, { type: 'Sales', id: 'DOCS' }, 'BillingSales', 'JobQuotes'] as const;
const ORDERS = [{ type: 'Orders', id: 'LIST' }] as const;
const INVOICES = [{ type: 'Invoices', id: 'LIST' }] as const;

export const companyBusinessApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCompanyQuotes: builder.query<CompanyQuotePageDto, CompanyList & { id: number }>({
      query: (args) => withQuery(`${companies}/${args.id}/quotes`, args),
      providesTags: [...QUOTES, ...ORDERS],
    }),
    getCompanyOrders: builder.query<CompanyOrderPageDto, CompanyList & { id: number }>({
      query: (args) => withQuery(`${companies}/${args.id}/orders`, args),
      providesTags: [...ORDERS],
    }),
    getCompanyWork: builder.query<CompanyWorkPageDto, CompanyList & { id: number; Type?: 'quote' | 'order' | 'job' | 'invoice' }>({
      query: (args) => withQuery(`${companies}/${args.id}/work`, args),
      providesTags: [...QUOTES, ...ORDERS, ...INVOICES, 'Jobs'],
    }),
    getCompanyLedger: builder.query<CompanyLedgerDto, CompanyPaging & { id: number }>({
      query: (args) => withQuery(`${companies}/${args.id}/ledger`, args),
      providesTags: [...INVOICES],
    }),
    getCompanySchedule: builder.query<CompanyScheduleDto, CompanyPaging & { id: number; View?: 'all' | 'overdue' | 'upcoming' | 'completed' }>({
      query: (args) => withQuery(`${companies}/${args.id}/jobs`, args),
      providesTags: ['Jobs'],
    }),
    getCompanyPricing: builder.query<CompanyPricingDto, CompanySources & CompanyPaging & { id: number }>({
      query: (args) => withQuery(`${companies}/${args.id}/pricing`, args),
      providesTags: [...QUOTES, ...INVOICES],
    }),
  }),
});

export const {
  useGetCompanyQuotesQuery,
  useGetCompanyOrdersQuery,
  useGetCompanyWorkQuery,
  useGetCompanyLedgerQuery,
  useGetCompanyScheduleQuery,
  useGetCompanyPricingQuery,
} = companyBusinessApi;
