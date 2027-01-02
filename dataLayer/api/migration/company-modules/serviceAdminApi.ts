import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { AccountPlanDto } from '@/client-side.Commons/dataLayer/open-api/models/AccountPlanDto';
import type { AccountServiceDto } from '@/client-side.Commons/dataLayer/open-api/models/AccountServiceDto';
import type { AccountServicesDto } from '@/client-side.Commons/dataLayer/open-api/models/AccountServicesDto';
import type { PackagePreviewDto } from '@/client-side.Commons/dataLayer/open-api/models/PackagePreviewDto';
import type { ServiceOfferDto } from '@/client-side.Commons/dataLayer/open-api/models/ServiceOfferDto';
import type { ServiceOfferSaveDto } from '@/client-side.Commons/dataLayer/open-api/models/ServiceOfferSaveDto';
import type { ServiceOffersDto } from '@/client-side.Commons/dataLayer/open-api/models/ServiceOffersDto';
import type { ServicePackageDto } from '@/client-side.Commons/dataLayer/open-api/models/ServicePackageDto';
import type { ServicePackageSaveDto } from '@/client-side.Commons/dataLayer/open-api/models/ServicePackageSaveDto';
import type { ServicePackagesDto } from '@/client-side.Commons/dataLayer/open-api/models/ServicePackagesDto';
import type { ServicePricingPreviewDto } from '@/client-side.Commons/dataLayer/open-api/models/ServicePricingPreviewDto';
import type { ServiceProductOptionDto } from '@/client-side.Commons/dataLayer/open-api/models/ServiceProductOptionDto';

// api-server's ServiceAdminController: prices, packages and the services of accounts, for the operator.
// Errors are ProblemDetails (code in brackets): 400 ValidationFailed; 403 NotSiteOwner; 404 ModuleNotFound, PackageNotFound, AccountNotFound;
// 409 Changed, CompaniesChanged (errors.Companies holds the new number). Dates are unix seconds.
const offers = APP_CONFIG.BASE_API_URL + 'service-offers';
const packages = APP_CONFIG.BASE_API_URL + 'service-packages';
const accounts = APP_CONFIG.BASE_API_URL + 'service-accounts';

export type {
  AccountPlanDto, AccountServiceDto, AccountServicesDto, PackagePreviewDto, ServiceOfferDto, ServiceOfferSaveDto, ServiceOffersDto, ServicePackageDto,
  ServicePackageSaveDto, ServicePackagesDto, ServicePricingPreviewDto, ServiceProductOptionDto,
};

const once = { retryCondition: () => false };

export const serviceAdminApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getServiceOffers: builder.query<ServiceOffersDto, void>({ query: () => ({ url: offers }), providesTags: ['ServiceAdmin'] }),
    getServicePricingPreview: builder.query<ServicePricingPreviewDto, { key: string; productId: number }>({
      query: ({ key, productId }) => ({ url: `${offers}/${encodeURIComponent(key)}/pricing-preview`, params: { productId } }),
      providesTags: ['ServiceAdmin'],
    }),
    saveServiceOffer: builder.mutation<ServiceOffersDto, { key: string; body: ServiceOfferSaveDto }>({
      query: ({ key, body }) => ({ url: `${offers}/${encodeURIComponent(key)}`, method: 'PUT', body }),
      extraOptions: once,
      invalidatesTags: ['ServiceAdmin', 'CompanyModules', 'Menu'],
    }),
    getServicePackages: builder.query<ServicePackagesDto, void>({ query: () => ({ url: packages }), providesTags: ['ServiceAdmin'] }),
    saveServicePackage: builder.mutation<ServicePackagesDto, { id?: number; body: ServicePackageSaveDto }>({
      query: ({ id, body }) => ({ url: id == null ? packages : `${packages}/${id}`, method: id == null ? 'POST' : 'PUT', body }),
      extraOptions: once,
      invalidatesTags: ['ServiceAdmin', 'CompanyModules'],
    }),
    getAccountPlans: builder.query<AccountPlanDto[], void>({ query: () => ({ url: accounts }), providesTags: ['ServiceAdmin'] }),
    getAccountServices: builder.query<AccountServicesDto, number>({ query: (companyId) => ({ url: `${accounts}/${companyId}` }), providesTags: ['ServiceAdmin'] }),
    getAccountPackagePreview: builder.query<PackagePreviewDto, { companyId: number; packageId: number | null }>({
      query: ({ companyId, packageId }) => ({ url: `${accounts}/${companyId}/package-preview`, params: packageId == null ? {} : { packageId } }),
      providesTags: ['ServiceAdmin'],
    }),
    setAccountPackage: builder.mutation<AccountServicesDto, { companyId: number; packageId: number | null; version: number }>({
      query: ({ companyId, packageId, version }) => ({ url: `${accounts}/${companyId}/package`, method: 'PUT', body: { PackageId: packageId, Version: version } }),
      extraOptions: once,
      invalidatesTags: ['ServiceAdmin', 'CompanyModules', 'Menu'],
    }),
    setAccountNoCharge: builder.mutation<AccountServicesDto, { companyId: number; key: string; given: boolean; version: number }>({
      query: ({ companyId, key, given, version }) => ({ url: `${accounts}/${companyId}/no-charge/${encodeURIComponent(key)}`, method: 'PUT', body: { Given: given, Version: version } }),
      extraOptions: once,
      invalidatesTags: ['ServiceAdmin', 'CompanyModules', 'Menu'],
    }),
  }),
});

export const {
  useGetServiceOffersQuery, useGetServicePricingPreviewQuery, useSaveServiceOfferMutation, useGetServicePackagesQuery, useSaveServicePackageMutation,
  useGetAccountPlansQuery, useGetAccountServicesQuery, useGetAccountPackagePreviewQuery, useSetAccountPackageMutation, useSetAccountNoChargeMutation,
} = serviceAdminApi;
