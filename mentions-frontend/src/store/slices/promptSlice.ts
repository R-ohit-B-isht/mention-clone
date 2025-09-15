import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'

interface Prompt {
  id: string
  title: string
  content: string
  workspace_id: string
  created_at: string
  updated_at: string
  category?: string
  tags?: string[]
}

interface PromptExecution {
  id: string
  prompt_id: string
  ai_model: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  response?: string
  created_at: string
  execution_time?: number
}

interface PromptState {
  prompts: Prompt[]
  executions: PromptExecution[]
  selectedPrompt: Prompt | null
  loading: boolean
  error: string | null
}

export const loadPrompts = createAsyncThunk(
  'prompts/loadPrompts',
  async (workspaceId: string) => {
    const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
    const response = await fetch(`${API_BASE_URL}/api/prompts?workspace_id=${workspaceId}`)
    if (!response.ok) {
      throw new Error('Failed to load prompts')
    }
    return response.json()
  }
)

export const createPrompt = createAsyncThunk(
  'prompts/createPrompt',
  async (promptData: Omit<Prompt, 'id' | 'created_at' | 'updated_at'>) => {
    const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
    const response = await fetch(`${API_BASE_URL}/api/prompts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(promptData)
    })
    if (!response.ok) {
      throw new Error('Failed to create prompt')
    }
    return response.json()
  }
)

export const executePrompt = createAsyncThunk(
  'prompts/executePrompt',
  async ({ promptId, aiModel }: { promptId: string; aiModel: string }) => {
    const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
    const response = await fetch(`${API_BASE_URL}/api/prompts/${promptId}/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ai_model: aiModel })
    })
    if (!response.ok) {
      throw new Error('Failed to execute prompt')
    }
    return response.json()
  }
)

const promptSlice = createSlice({
  name: 'prompts',
  initialState: {
    prompts: [],
    executions: [],
    selectedPrompt: null,
    loading: false,
    error: null
  } as PromptState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    selectPrompt: (state, action: PayloadAction<Prompt | null>) => {
      state.selectedPrompt = action.payload
    },
    updatePromptExecution: (state, action: PayloadAction<PromptExecution>) => {
      const index = state.executions.findIndex(exec => exec.id === action.payload.id)
      if (index !== -1) {
        state.executions[index] = action.payload
      } else {
        state.executions.push(action.payload)
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadPrompts.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(loadPrompts.fulfilled, (state, action) => {
        state.loading = false
        state.prompts = action.payload
      })
      .addCase(loadPrompts.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to load prompts'
      })
      .addCase(createPrompt.fulfilled, (state, action) => {
        state.prompts.push(action.payload)
      })
      .addCase(createPrompt.rejected, (state, action) => {
        state.error = action.error.message || 'Failed to create prompt'
      })
      .addCase(executePrompt.fulfilled, (state, action) => {
        state.executions.push(action.payload)
      })
      .addCase(executePrompt.rejected, (state, action) => {
        state.error = action.error.message || 'Failed to execute prompt'
      })
  }
})

export const { clearError, selectPrompt, updatePromptExecution } = promptSlice.actions
export default promptSlice.reducer
