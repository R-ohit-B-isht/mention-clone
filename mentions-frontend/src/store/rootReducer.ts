import { combineReducers } from '@reduxjs/toolkit'
import { promptApi } from '@/features/prompt-management/services/promptApi'
import workspaceSlice from './slices/workspaceSlice'
import uiSlice from './slices/uiSlice'
import authSlice from './slices/authSlice'
import dashboardSlice from './slices/dashboardSlice'
import promptSlice from './slices/promptSlice'

const rootReducer = combineReducers({
  workspace: workspaceSlice,
  ui: uiSlice,
  auth: authSlice,
  dashboard: dashboardSlice,
  prompts: promptSlice,
  [promptApi.reducerPath]: promptApi.reducer
})

export default rootReducer
