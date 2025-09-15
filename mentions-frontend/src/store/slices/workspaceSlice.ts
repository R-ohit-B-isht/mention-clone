import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit'

interface WorkspaceState {
  selectedWorkspace: string | null
  workspaces: Array<{
    id: string
    name: string
    description: string
    createdAt: string
  }>
  isLoading: boolean
  error: string | null
  brands: Array<{
    id: string
    name: string
    industry: string
    competitors: string[]
  }>
  selectedBrand: string
  currentBrandId: string
  currentWorkspaceId: string
  hasCompletedOnboarding: boolean
  brandLoaded: boolean
}

const initialState: WorkspaceState = {
  selectedWorkspace: null,
  workspaces: [],
  isLoading: false,
  error: null,
  brands: [],
  selectedBrand: '',
  currentBrandId: '',
  currentWorkspaceId: '',
  hasCompletedOnboarding: false,
  brandLoaded: false
}

export const fetchWorkspaces = createAsyncThunk(
  'workspace/fetchWorkspaces',
  async (_, { rejectWithValue }) => {
    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
      const response = await fetch(`${API_BASE_URL}/api/workspaces`)
      if (!response.ok) throw new Error('Failed to fetch workspaces')
      return await response.json()
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Unknown error')
    }
  }
)

export const workspaceSlice = createSlice({
  name: 'workspace',
  initialState,
  reducers: {
    setSelectedWorkspace: (state, action: PayloadAction<string>) => {
      state.selectedWorkspace = action.payload
    },
    clearError: (state) => {
      state.error = null
    },
    setBrands: (state, action: PayloadAction<WorkspaceState['brands']>) => {
      state.brands = action.payload
    },
    setSelectedBrand: (state, action: PayloadAction<string>) => {
      state.selectedBrand = action.payload
    },
    setCurrentBrandId: (state, action: PayloadAction<string>) => {
      state.currentBrandId = action.payload
    },
    setCurrentWorkspaceId: (state, action: PayloadAction<string>) => {
      state.currentWorkspaceId = action.payload
    },
    setHasCompletedOnboarding: (state, action: PayloadAction<boolean>) => {
      state.hasCompletedOnboarding = action.payload
    },
    setBrandLoaded: (state, action: PayloadAction<boolean>) => {
      state.brandLoaded = action.payload
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWorkspaces.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchWorkspaces.fulfilled, (state, action) => {
        state.isLoading = false
        state.workspaces = action.payload
      })
      .addCase(fetchWorkspaces.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })
  }
})

export const { 
  setSelectedWorkspace, 
  clearError,
  setBrands,
  setSelectedBrand,
  setCurrentBrandId,
  setCurrentWorkspaceId,
  setHasCompletedOnboarding,
  setBrandLoaded
} = workspaceSlice.actions
export default workspaceSlice.reducer
