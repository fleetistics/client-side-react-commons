import type { CitizenPublicCategoryDto } from '@/client-side.Commons/dataLayer/open-api/models/CitizenPublicCategoryDto';
import type { CitizenPublicFormDto } from '@/client-side.Commons/dataLayer/open-api/models/CitizenPublicFormDto';
import type { CitizenPublicReceiptDto } from '@/client-side.Commons/dataLayer/open-api/models/CitizenPublicReceiptDto';

// Types only, for the public report form (/api/public/citizen-report/{key}), which uses neither the store nor the session.

export type { CitizenPublicCategoryDto, CitizenPublicFormDto, CitizenPublicReceiptDto };

/** The part "report" (JSON) of a sent report; the parts "photo" follow it. Written by hand: a multipart body is not in the OpenAPI document. */
export type CitizenPublicReport = {
  SubmissionId: string;
  CategoryCode: string;
  SubCode: string;
  Description: string;
  Location: string;
  Latitude?: number;
  Longitude?: number;
  IsAnonymous: boolean;
  ReporterName?: string;
  ReporterEmail?: string;
  ReporterPhone?: string;
  WantsReceipt: boolean;
  Website?: string;
};
