import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { CaseReminderDto } from '@/client-side.Commons/dataLayer/open-api/models/CaseReminderDto';
import type { CaseReminderSaveDto } from '@/client-side.Commons/dataLayer/open-api/models/CaseReminderSaveDto';
import type { NotificationChannelDto } from '@/client-side.Commons/dataLayer/open-api/models/NotificationChannelDto';
import type { NotificationFiguresDto } from '@/client-side.Commons/dataLayer/open-api/models/NotificationFiguresDto';
import type { NotificationMemberDto } from '@/client-side.Commons/dataLayer/open-api/models/NotificationMemberDto';
import type { NotificationSettingsDto } from '@/client-side.Commons/dataLayer/open-api/models/NotificationSettingsDto';
import type { NotificationSettingsSaveDto } from '@/client-side.Commons/dataLayer/open-api/models/NotificationSettingsSaveDto';
import type { ReminderTemplateDto } from '@/client-side.Commons/dataLayer/open-api/models/ReminderTemplateDto';
import type { ReminderTemplateSaveDto } from '@/client-side.Commons/dataLayer/open-api/models/ReminderTemplateSaveDto';

export type {
  CaseReminderDto, CaseReminderSaveDto, NotificationChannelDto, NotificationFiguresDto, NotificationMemberDto, NotificationSettingsDto,
  NotificationSettingsSaveDto, ReminderTemplateDto, ReminderTemplateSaveDto,
};

// api-server's NotificationSettingsController (/api/notification-settings), ReminderTemplatesController (/api/reminder-templates) and the reminder of a
// support case (PUT .../{number}/reminder on both sides). Errors: 400 ValidationFailed (errors.<field>; for the settings "Channels.<EventId>.<field>");
// 404 TemplateNotFound, CaseNotFound; 409 SettingsChanged, TemplateChanged, NameInUse, ReminderChanged, CaseClosed. Dates are unix seconds.
const settings = APP_CONFIG.BASE_API_URL + 'notification-settings';
const templates = APP_CONFIG.BASE_API_URL + 'reminder-templates';

export const notificationsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getNotificationSettings: builder.query<NotificationSettingsDto, void>({
      query: () => settings,
      providesTags: ['NotificationSettings'],
    }),
    // 200: the whole page.
    saveNotificationSettings: builder.mutation<NotificationSettingsDto, NotificationSettingsSaveDto>({
      query: (body) => ({ url: settings, method: 'PUT', body }),
      extraOptions: { retryCondition: () => false },
      // Also after an error: somebody else may have saved, or the answer was lost.
      invalidatesTags: ['NotificationSettings'],
    }),
    getReminderTemplates: builder.query<ReminderTemplateDto[], void>({
      query: () => templates,
      providesTags: ['ReminderTemplates'],
    }),
    // 201. [Idempotent].
    createReminderTemplate: builder.mutation<ReminderTemplateDto, { body: ReminderTemplateSaveDto; key: string }>({
      query: ({ body, key }) => ({ url: templates, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: ['ReminderTemplates'],
    }),
    updateReminderTemplate: builder.mutation<ReminderTemplateDto, { id: number; body: ReminderTemplateSaveDto }>({
      query: ({ id, body }) => ({ url: `${templates}/${id}`, method: 'PUT', body }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: ['ReminderTemplates'],
    }),
    // 204, also when it is already gone.
    deleteReminderTemplate: builder.mutation<void, number>({
      query: (id) => ({ url: `${templates}/${id}`, method: 'DELETE' }),
      invalidatesTags: ['ReminderTemplates'],
    }),
    // 200: the reminder. `staff` uses the operator's side.
    saveCaseReminder: builder.mutation<CaseReminderDto, { number: number; staff: boolean; body: CaseReminderSaveDto }>({
      query: ({ number, staff, body }) => ({
        url: `${APP_CONFIG.BASE_API_URL}${staff ? 'support-cases-admin' : 'support-cases'}/${number}/reminder`, method: 'PUT', body,
      }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: ['SupportCases'],
    }),
  }),
});

export const {
  useGetNotificationSettingsQuery, useSaveNotificationSettingsMutation, useGetReminderTemplatesQuery, useCreateReminderTemplateMutation,
  useUpdateReminderTemplateMutation, useDeleteReminderTemplateMutation, useSaveCaseReminderMutation,
} = notificationsApi;
