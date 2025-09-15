import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'

interface DashboardState {
  visibilityTrends: Array<{name: string, mentions: number, visibility: number}>
  competitorData: Array<{name: string, mentions: number, sentiment: number}>
  visibilityMetrics: {
    totalMentions: number
    sentimentScore: number | string
    visibilityScore?: number | string
    averagePosition: number
  } | null
  loading: boolean
  error: string | null
  aiModels: Array<{
    name: string
    status: string
    lastQuery: string
    responseTime: number
    color: string
    mentions: number
    visibility: number
    trend: string
  }>
  recentActivity: Array<{
    user?: string
    brand?: string
    action?: string
    message?: string
    workspace?: string
    timestamp?: string
    type?: string
    model?: string
    prompt?: string
  }>
  workspaces: Array<{
    id: string
    name: string
    description: string
    status?: string
    members?: number
    mentions?: number
    growth?: number
  }>
}

export const loadDashboardData = createAsyncThunk(
  'dashboard/loadData',
  async (workspaceId: string) => {
    const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
    const response = await fetch(`${API_BASE_URL}/api/analytics/dashboard/${workspaceId}`)
    if (!response.ok) {
      throw new Error('Failed to load dashboard data')
    }
    return response.json()
  }
)

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    visibilityTrends: [],
    competitorData: [],
    visibilityMetrics: null,
    loading: false,
    error: null,
    aiModels: [],
    recentActivity: [],
    workspaces: []
  } as DashboardState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    updateVisibilityTrends: (state, action: PayloadAction<Array<{name: string, mentions: number, visibility: number}>>) => {
      state.visibilityTrends = action.payload
    },
    updateCompetitorData: (state, action: PayloadAction<Array<{name: string, mentions: number, sentiment: number}>>) => {
      state.competitorData = action.payload
    },
    updateVisibilityMetrics: (state, action: PayloadAction<DashboardState['visibilityMetrics']>) => {
      state.visibilityMetrics = action.payload
    },
    updateAiModels: (state, action: PayloadAction<DashboardState['aiModels']>) => {
      state.aiModels = action.payload
    },
    updateRecentActivity: (state, action: PayloadAction<DashboardState['recentActivity']>) => {
      state.recentActivity = action.payload
    },
    updateWorkspaces: (state, action: PayloadAction<DashboardState['workspaces']>) => {
      state.workspaces = action.payload
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadDashboardData.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(loadDashboardData.fulfilled, (state, action) => {
        state.loading = false
        const payload = action.payload
        
        if (payload.visibilityMetrics) {
          state.visibilityMetrics = {
            totalMentions: payload.visibilityMetrics.total_mentions || 0,
            sentimentScore: payload.visibilityMetrics.sentiment_score || 0,
            visibilityScore: payload.visibilityMetrics.visibility_score || 0,
            averagePosition: payload.visibilityMetrics.average_position || 0
          }
        }
        
        if (payload.competitorAnalysis) {
          state.competitorData = payload.competitorAnalysis.competitors || []
        }
        
        if (payload.insights) {
          state.recentActivity = payload.insights.recent_insights || []
        }
        
        state.visibilityTrends = payload.visibilityTrends || []
        state.aiModels = payload.aiModels || []
        state.workspaces = payload.workspaces || []
      })
      .addCase(loadDashboardData.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to load dashboard data'
      })
  }
})

export const { clearError, updateVisibilityTrends, updateCompetitorData, updateVisibilityMetrics, updateAiModels, updateRecentActivity, updateWorkspaces, setLoading, setError } = dashboardSlice.actions
export default dashboardSlice.reducer
