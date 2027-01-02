import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { EmailTemplateDto } from '@/client-side.Commons/dataLayer/open-api/models/EmailTemplateDto';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

export type { EmailTemplateDto };

// api-server's EmailTemplatesController. Every call answers with all five emails. Errors: 400 ValidationFailed (errors.Subject, errors.Text);
// 404 TemplateNotFound.
const base = APP_CONFIG.BASE_API_URL + 'companies/current/email-templates';

export const emailTemplatesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getEmailTemplates: builder.query<EmailTemplateDto[], void>({ query: () => ({ url: base }), providesTags: ['EmailTemplates'] }),
    saveEmailTemplate: builder.mutation<EmailTemplateDto[], { kindId: number; subject: string; text: string }>({
      query: ({ kindId, subject, text }) => ({ url: `${base}/${kindId}`, method: 'PUT', body: { Subject: subject, Text: text } }),
      invalidatesTags: ['EmailTemplates'],
    }),
    resetEmailTemplate: builder.mutation<EmailTemplateDto[], number>({
      query: (kindId) => ({ url: `${base}/${kindId}`, method: 'DELETE' }),
      invalidatesTags: ['EmailTemplates'],
    }),
  }),
});

export const { useGetEmailTemplatesQuery, useSaveEmailTemplateMutation, useResetEmailTemplateMutation } = emailTemplatesApi;
