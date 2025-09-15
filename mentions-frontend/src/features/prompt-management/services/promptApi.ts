import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { RootState } from '@/store'

export interface Prompt {
  id: string
  title: string
  content: string
  workspace_id: string
  created_at: string
  updated_at: string
  category?: string
  tags?: string[]
}

export interface PromptExecution {
  id: string
  prompt_id: string
  ai_model: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  response?: string
  created_at: string
  execution_time?: number
}

export interface CreatePromptRequest {
  title: string
  content: string
  workspace_id: string
  category?: string
  tags?: string[]
}

export const promptApi = createApi({
  reducerPath: 'promptApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/prompts',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token
      if (token) {
        headers.set('authorization', `Bearer ${token}`)
      }
      headers.set('content-type', 'application/json')
      return headers
    }
  }),
  tagTypes: ['Prompt', 'Execution', 'Performance'],
  endpoints: (builder) => ({
    getPrompts: builder.query<Prompt[], string>({
      query: (workspaceId) => `?workspace_id=${workspaceId}`,
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'Prompt' as const, id })), 'Prompt']
          : ['Prompt']
    }),
    createPrompt: builder.mutation<Prompt, CreatePromptRequest>({
      query: (prompt) => ({
        url: '',
        method: 'POST',
        body: prompt
      }),
      invalidatesTags: ['Prompt']
    }),
    executePrompt: builder.mutation<PromptExecution, { promptId: string; aiModel: string }>({
      query: ({ promptId, aiModel }) => ({
        url: `/${promptId}/execute`,
        method: 'POST',
        body: { ai_model: aiModel }
      }),
      invalidatesTags: ['Execution', 'Performance']
    }),
    getPromptPerformance: builder.query<unknown, string>({
      query: (promptId) => `/performance/${promptId}`,
      providesTags: (_, __, promptId) => [{ type: 'Performance', id: promptId }]
    }),
    getExecutions: builder.query<PromptExecution[], string>({
      query: (workspaceId) => `/executions?workspace_id=${workspaceId}`,
      providesTags: ['Execution']
    })
  })
})

export const { 
  useGetPromptsQuery, 
  useCreatePromptMutation, 
  useExecutePromptMutation,
  useGetPromptPerformanceQuery,
  useGetExecutionsQuery
} = promptApi
