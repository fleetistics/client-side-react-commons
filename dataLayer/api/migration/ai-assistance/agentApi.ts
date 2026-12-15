import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { AgentAskDto } from '@/client-side.Commons/dataLayer/open-api/models/AgentAskDto';
import type { AgentResultDto } from '@/client-side.Commons/dataLayer/open-api/models/AgentResultDto';
import type { AgentSettingsPutDto } from '@/client-side.Commons/dataLayer/open-api/models/AgentSettingsPutDto';
import type { AgentSkillDto } from '@/client-side.Commons/dataLayer/open-api/models/AgentSkillDto';
import type { AgentSkillPutDto } from '@/client-side.Commons/dataLayer/open-api/models/AgentSkillPutDto';
import type { AgentStateDto } from '@/client-side.Commons/dataLayer/open-api/models/AgentStateDto';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

// api-server's AiAgentController (/api/ai-agent/*): the AI Agent of the caller's current company. Any member asks; editing skills and the
// settings is for the company's Administrator (403 AdministratorOnly otherwise: the page hides those controls and shows the server's
// sentence if a call is made anyway). Types are generated from the OpenAPI.
// Errors are ProblemDetails: 400 InvalidQuestion, 400 NotAvailable (the topic has no data in the portal yet), 400 InvalidSkill (name, text
// or topic), 400 InvalidSetting (the fuel price), 404 NotFound (a skill or a run that is not the company's).
// Not enough credits is NOT an error: ask answers 200 with Mode = "refused". Everything is cached under the 'AiAgent' tag: asking changes
// the balance and the recent list, editing a skill changes the skills, so each mutation refreshes the state.
const STATE_TAG = { type: 'AiAgent', id: 'STATE' } as const;

const base = APP_CONFIG.BASE_API_URL + 'ai-agent';

export const agentApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: balance, skills (with Available = false for the ones without data), preset questions, recent questions, the fuel price.
    getAgentState: builder.query<AgentStateDto, void>({
      query: () => ({ url: `${base}/state` }),
      providesTags: [STATE_TAG],
    }),

    // 200: the answer, or Mode = "refused" without one. The model may take up to about a minute (two attempts), so the page shows its working
    // steps until this returns. apiSlice retries a network error or 5xx twice: a retry after a lost answer asks, and holds credits, a second
    // time (the first hold is released after 5 minutes).
    askAgent: builder.mutation<AgentResultDto, AgentAskDto>({
      query: (body) => ({ url: `${base}/ask`, method: 'POST', body }),
      invalidatesTags: [STATE_TAG],
    }),

    // 200: a finished question again (Recent questions); free. 404 when it is not this company's.
    getAgentRun: builder.mutation<AgentResultDto, number>({
      query: (runId) => ({ url: `${base}/runs/${runId}` }),
    }),

    // 200: the skill after the edit. A built-in skill keeps its name; a custom skill may change name and topic.
    putAgentSkill: builder.mutation<AgentSkillDto, { key: string; body: AgentSkillPutDto }>({
      query: ({ key, body }) => ({ url: `${base}/skills/${encodeURIComponent(key)}`, method: 'PUT', body }),
      invalidatesTags: [STATE_TAG],
    }),

    // 200: the new custom skill (its Key is generated).
    postAgentSkill: builder.mutation<AgentSkillDto, AgentSkillPutDto>({
      query: (body) => ({ url: `${base}/skills`, method: 'POST', body }),
      invalidatesTags: [STATE_TAG],
    }),

    // 204: deletes a custom skill, or resets an edited built-in skill to its original text.
    deleteAgentSkill: builder.mutation<void, string>({
      query: (key) => ({ url: `${base}/skills/${encodeURIComponent(key)}`, method: 'DELETE' }),
      invalidatesTags: [STATE_TAG],
    }),

    // 204: the company's fuel price (null = back to the default).
    putAgentSettings: builder.mutation<void, AgentSettingsPutDto>({
      query: (body) => ({ url: `${base}/settings`, method: 'PUT', body }),
      invalidatesTags: [STATE_TAG],
    }),
  }),
});

export const {
  useGetAgentStateQuery,
  useAskAgentMutation,
  useGetAgentRunMutation,
  usePutAgentSkillMutation,
  usePostAgentSkillMutation,
  useDeleteAgentSkillMutation,
  usePutAgentSettingsMutation,
} = agentApi;
