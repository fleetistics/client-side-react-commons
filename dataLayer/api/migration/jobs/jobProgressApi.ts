import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { JobProgressDto } from '@/client-side.Commons/dataLayer/open-api/models/JobProgressDto';
import type { JobProgressRowDto } from '@/client-side.Commons/dataLayer/open-api/models/JobProgressRowDto';

export type { JobProgressDto, JobProgressRowDto };

// api-server's JobProgressController (/api/jobs/progress): the jobs planned for one day against the clock, read only. Without a date the server
// answers the company's today. The 'Jobs' tag makes a step taken in the job window read the day again.
export const jobProgressApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getJobProgress: builder.query<JobProgressDto, { date?: string }>({
      query: (params) => ({ url: APP_CONFIG.BASE_API_URL + 'jobs/progress', params }),
      providesTags: ['Jobs'],
    }),
  }),
});

export const { useGetJobProgressQuery } = jobProgressApi;
