import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { MyTrainingDto } from '@/client-side.Commons/dataLayer/open-api/models/MyTrainingDto';
import type { PostTrainingFeedbackDto } from '@/client-side.Commons/dataLayer/open-api/models/PostTrainingFeedbackDto';
import type { RunTrainingChecksDto } from '@/client-side.Commons/dataLayer/open-api/models/RunTrainingChecksDto';
import type { StartTrainingAttemptDto } from '@/client-side.Commons/dataLayer/open-api/models/StartTrainingAttemptDto';
import type { SubmitAnswersDto } from '@/client-side.Commons/dataLayer/open-api/models/SubmitAnswersDto';
import type { SubmitAnswersResultDto } from '@/client-side.Commons/dataLayer/open-api/models/SubmitAnswersResultDto';
import type { TrainingAttemptDto } from '@/client-side.Commons/dataLayer/open-api/models/TrainingAttemptDto';
import type { TrainingChecksResultDto } from '@/client-side.Commons/dataLayer/open-api/models/TrainingChecksResultDto';
import type { TrainingDashboardDto } from '@/client-side.Commons/dataLayer/open-api/models/TrainingDashboardDto';
import type { TrainingFeedbackDto } from '@/client-side.Commons/dataLayer/open-api/models/TrainingFeedbackDto';
import type { TrainingFeedbackReceiptDto } from '@/client-side.Commons/dataLayer/open-api/models/TrainingFeedbackReceiptDto';
import type { TrainingPeoplePageDto } from '@/client-side.Commons/dataLayer/open-api/models/TrainingPeoplePageDto';
import type { TrainingPersonRecordDto } from '@/client-side.Commons/dataLayer/open-api/models/TrainingPersonRecordDto';
import type { UpdateTrainingFeedbackDto } from '@/client-side.Commons/dataLayer/open-api/models/UpdateTrainingFeedbackDto';

// api-server's TrainingController (/api/training/*): in-app training. Everything is scoped to the token's company and user. Errors are ProblemDetails (code in brackets):
//   403 SiteOwnerOnly | TrainingAdminOnly | AdminTrackOnly | NotAttemptOwner; 404 CourseNotFound | AttemptNotFound | PersonNotFound | FeedbackNotFound;
//   409 AttemptFinished | AnswerLocked | ConcurrencyConflict; 400 ValidationFailed (field errors keyed like the request: SlideId, Answers, Kind, Message, RequestId ...).
// 401 is handled by the shared API layer.
const base = APP_CONFIG.BASE_API_URL + 'training';

const MY_TAG = { type: 'Training', id: 'MY' } as const;
const FEEDBACK_TAG = { type: 'Training', id: 'FEEDBACK' } as const;
const DASH_TAG = { type: 'Training', id: 'DASHBOARD' } as const;

export type {
  MyTrainingDto, PostTrainingFeedbackDto, RunTrainingChecksDto, StartTrainingAttemptDto, SubmitAnswersDto, SubmitAnswersResultDto, TrainingAttemptDto, TrainingChecksResultDto,
  TrainingDashboardDto, TrainingFeedbackDto, TrainingFeedbackReceiptDto, TrainingPeoplePageDto, TrainingPersonRecordDto, UpdateTrainingFeedbackDto,
};

export type SubmitTrainingAnswersArg = { attemptId: number; body: SubmitAnswersDto };
export type UpdateTrainingFeedbackArg = { id: number; body: UpdateTrainingFeedbackDto };
export type TrainingDashboardArg = { period?: string; track?: string; courseId?: string; userId?: number };
export type TrainingCsvFile = { text: string; fileName: string };
export type TrainingPeopleArg = { search?: string; role?: string; status?: string; sortBy?: string; sortDir?: string; page?: number; pageSize?: number };

export const trainingApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: the caller's courses (Everyone track; the admins track too for an admin) with status, best score and progress series.
    getMyTraining: builder.query<MyTrainingDto, void>({
      query: () => ({ url: `${base}/my` }),
      providesTags: [MY_TAG],
    }),
    // 200: the same attempt for the same RequestId, else the open attempt at the current course version, else a new one. Questions carry no answer key until answered.
    startTrainingAttempt: builder.mutation<TrainingAttemptDto, StartTrainingAttemptDto>({
      query: (body) => ({ url: `${base}/attempts`, method: 'POST', body }),
      invalidatesTags: [MY_TAG],
    }),
    // 200: an attempt (own, or a colleague's for an admin).
    getTrainingAttempt: builder.query<TrainingAttemptDto, number>({
      query: (id) => ({ url: `${base}/attempts/${id}` }),
    }),
    // 200: graded answers of one slide (final). 409 AnswerLocked if already answered, 409 AttemptFinished if finished or the course changed.
    submitTrainingAnswers: builder.mutation<SubmitAnswersResultDto, SubmitTrainingAnswersArg>({
      query: ({ attemptId, body }) => ({ url: `${base}/attempts/${attemptId}/answers`, method: 'POST', body }),
      invalidatesTags: [MY_TAG, DASH_TAG],
    }),
    // 200: a person's record (yourself, or a member of your company for an admin).
    getTrainingPerson: builder.query<TrainingPersonRecordDto, number>({
      query: (userId) => ({ url: `${base}/people/${userId}` }),
      providesTags: [DASH_TAG],
    }),
    // 200: a receipt; Created is false when an earlier report was returned (same RequestId, or an open automatic report for the slide).
    postTrainingFeedback: builder.mutation<TrainingFeedbackReceiptDto, PostTrainingFeedbackDto>({
      query: (body) => ({ url: `${base}/feedback`, method: 'POST', body }),
      invalidatesTags: [FEEDBACK_TAG, DASH_TAG],
    }),
    // 200 (company admin): KPIs, timeline, scatter, per-course analytics, hardest questions, picker people, drill-down lists.
    getTrainingDashboard: builder.query<TrainingDashboardDto, TrainingDashboardArg | void>({
      query: (params) => ({ url: `${base}/dashboard`, params: params ?? undefined }),
      providesTags: [DASH_TAG],
    }),
    // 200 (company admin): one page of people.
    getTrainingPeople: builder.query<TrainingPeoplePageDto, TrainingPeopleArg | void>({
      query: (params) => ({ url: `${base}/people`, params: params ?? undefined }),
      providesTags: [DASH_TAG],
    }),
    // 200 (company admin): every matching person (all pages) as a CSV file (text/csv). Read as text with the server's file name; no tag. Run it through `.unwrap()` and show failures with the error helpers.
    exportTrainingPeople: builder.query<TrainingCsvFile, Omit<TrainingPeopleArg, 'page' | 'pageSize'>>({
      query: (params) => ({
        url: `${base}/people/export`,
        params,
        responseHandler: async (response: Response) => {
          const text = await response.text();
          const match = /filename="?([^";]+)"?/i.exec(response.headers.get('Content-Disposition') ?? '');
          return { text, fileName: match?.[1] ?? 'training-people.csv' };
        },
      }),
      transformResponse: (value: unknown) => value as TrainingCsvFile,
    }),
    // 200 (SiteOwner): every report of every company, open first. Each has a Version for the PUT.
    getTrainingFeedback: builder.query<TrainingFeedbackDto[], void>({
      query: () => ({ url: `${base}/feedback` }),
      providesTags: [FEEDBACK_TAG],
    }),
    // 200 (SiteOwner): the saved report with its new Version. 409 ConcurrencyConflict: reload and try again.
    updateTrainingFeedback: builder.mutation<TrainingFeedbackDto, UpdateTrainingFeedbackArg>({
      query: ({ id, body }) => ({ url: `${base}/feedback/${id}`, method: 'PUT', body }),
      invalidatesTags: [FEEDBACK_TAG, DASH_TAG],
    }),
    // 200 (SiteOwner): runs the course checks with the portal's hook manifest, plus the server's self-tests. Writes nothing.
    runTrainingChecks: builder.mutation<TrainingChecksResultDto, RunTrainingChecksDto>({
      query: (body) => ({ url: `${base}/checks/run`, method: 'POST', body }),
    }),
  }),
});

export const {
  useGetMyTrainingQuery, useStartTrainingAttemptMutation, useGetTrainingAttemptQuery, useSubmitTrainingAnswersMutation, useGetTrainingPersonQuery, usePostTrainingFeedbackMutation,
  useGetTrainingDashboardQuery, useGetTrainingPeopleQuery, useLazyExportTrainingPeopleQuery, useGetTrainingFeedbackQuery, useUpdateTrainingFeedbackMutation, useRunTrainingChecksMutation,
} = trainingApi;
