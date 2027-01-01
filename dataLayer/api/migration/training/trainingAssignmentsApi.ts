import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { AssignmentCourseDto } from '@/client-side.Commons/dataLayer/open-api/models/AssignmentCourseDto';
import type { AssignmentCourseRowDto } from '@/client-side.Commons/dataLayer/open-api/models/AssignmentCourseRowDto';
import type { AssignmentDto } from '@/client-side.Commons/dataLayer/open-api/models/AssignmentDto';
import type { AssignmentMemberDto } from '@/client-side.Commons/dataLayer/open-api/models/AssignmentMemberDto';
import type { AssignmentOptionsDto } from '@/client-side.Commons/dataLayer/open-api/models/AssignmentOptionsDto';
import type { AssignmentPeoplePageDto } from '@/client-side.Commons/dataLayer/open-api/models/AssignmentPeoplePageDto';
import type { AssignmentPersonDto } from '@/client-side.Commons/dataLayer/open-api/models/AssignmentPersonDto';
import type { AssignmentSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/AssignmentSummaryDto';
import type { CreateAssignmentDto } from '@/client-side.Commons/dataLayer/open-api/models/CreateAssignmentDto';
import type { CreateAssignmentResultDto } from '@/client-side.Commons/dataLayer/open-api/models/CreateAssignmentResultDto';
import type { MyAssignmentDto } from '@/client-side.Commons/dataLayer/open-api/models/MyAssignmentDto';

// api-server's TrainingAssignmentsController (/api/training/assignments): course assignments of the caller's company. All need a training admin except `my`.
// Errors are ProblemDetails (code in brackets): 400 ValidationFailed (errors.<field>); 403 TrainingAdminOnly; 404 AssignmentNotFound;
// 409 AssignmentChanged, NobodyToAssign. DueDate and Today are days of the company, "YYYY-MM-DD"; other dates are unix seconds.
// States: 1 not started, 2 in progress, 3 overdue, 4 passed.
const base = APP_CONFIG.BASE_API_URL + 'training/assignments';

// My Training's tag: starting a course and submitting answers already invalidate it.
const MY_TAG = { type: 'Training', id: 'MY' } as const;
const TAG = { type: 'Training', id: 'ASSIGNMENTS' } as const;
const once = { retryCondition: () => false };

export type {
  AssignmentCourseDto, AssignmentCourseRowDto, AssignmentDto, AssignmentMemberDto, AssignmentOptionsDto, AssignmentPeoplePageDto, AssignmentPersonDto,
  AssignmentSummaryDto, CreateAssignmentDto, CreateAssignmentResultDto, MyAssignmentDto,
};

export const trainingAssignmentsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAssignmentSummary: builder.query<AssignmentSummaryDto, void>({ query: () => ({ url: `${base}/summary` }), providesTags: [TAG] }),
    getAssignmentCourses: builder.query<AssignmentCourseRowDto[], void>({ query: () => ({ url: `${base}/courses` }), providesTags: [TAG] }),
    getAssignmentCourse: builder.query<AssignmentCourseDto, string>({ query: (courseId) => ({ url: `${base}/courses/${encodeURIComponent(courseId)}` }), providesTags: [TAG] }),
    getAssignmentPeople: builder.query<AssignmentPeoplePageDto, { search?: string; overdue?: boolean; open?: boolean; page: number }>({
      query: (params) => ({ url: `${base}/people`, params }),
      providesTags: [TAG],
    }),
    getAssignmentOptions: builder.query<AssignmentOptionsDto, void>({ query: () => ({ url: `${base}/options` }) }),
    getAssignmentMembers: builder.query<AssignmentMemberDto[], { search?: string }>({ query: (params) => ({ url: `${base}/members`, params }) }),
    // [Idempotent]: `key` is a GUID sent as the Idempotency-Key header; a repeat after a lost answer sends the same key.
    createAssignment: builder.mutation<CreateAssignmentResultDto, { body: CreateAssignmentDto; key: string }>({
      query: ({ body, key }) => ({ url: base, method: 'POST', body, headers: { 'Idempotency-Key': key }, timeout: 60 * 1000 }),
      extraOptions: once,
      invalidatesTags: [TAG, MY_TAG],
    }),
    changeAssignmentDueDate: builder.mutation<void, { id: number; dueDate: string; version: number }>({
      query: ({ id, dueDate, version }) => ({ url: `${base}/${id}/due-date`, method: 'PUT', body: { DueDate: dueDate, Version: version } }),
      extraOptions: once,
      invalidatesTags: [TAG, MY_TAG],
    }),
    cancelAssignment: builder.mutation<void, { id: number; version: number }>({
      query: ({ id, version }) => ({ url: `${base}/${id}/cancel`, method: 'POST', body: { Version: version } }),
      extraOptions: once,
      invalidatesTags: [TAG, MY_TAG],
    }),
    getMyAssignments: builder.query<MyAssignmentDto[], void>({ query: () => ({ url: `${base}/my` }), providesTags: [MY_TAG] }),
  }),
});

export const {
  useGetAssignmentSummaryQuery, useGetAssignmentCoursesQuery, useGetAssignmentCourseQuery, useGetAssignmentPeopleQuery, useGetAssignmentOptionsQuery,
  useGetAssignmentMembersQuery, useCreateAssignmentMutation, useChangeAssignmentDueDateMutation, useCancelAssignmentMutation, useGetMyAssignmentsQuery,
} = trainingAssignmentsApi;
