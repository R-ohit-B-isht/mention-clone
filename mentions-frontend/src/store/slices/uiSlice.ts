import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface UIState {
  activeTab: string
  sidebarOpen: boolean
  theme: 'light' | 'dark'
  notifications: Array<{
    id: string
    type: 'success' | 'error' | 'warning' | 'info'
    message: string
    timestamp: number
  }>
  showOnboarding: boolean
  showBrandCreation: boolean
  showAlerts: boolean
  showSearch: boolean
  showFilters: boolean
  showSearchResults: boolean
}

const initialState: UIState = {
  activeTab: 'prompts',
  sidebarOpen: true,
  theme: 'dark',
  notifications: [],
  showOnboarding: false,
  showBrandCreation: false,
  showAlerts: false,
  showSearch: false,
  showFilters: false,
  showSearchResults: false
}

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setActiveTab: (state, action: PayloadAction<string>) => {
      state.activeTab = action.payload
    },
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen
    },
    setTheme: (state, action: PayloadAction<'light' | 'dark'>) => {
      state.theme = action.payload
    },
    addNotification: (state, action: PayloadAction<Omit<UIState['notifications'][0], 'id' | 'timestamp'>>) => {
      state.notifications.push({
        ...action.payload,
        id: Date.now().toString(),
        timestamp: Date.now()
      })
    },
    removeNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter(n => n.id !== action.payload)
    },
    clearNotifications: (state) => {
      state.notifications = []
    },
    setShowOnboarding: (state, action: PayloadAction<boolean>) => {
      state.showOnboarding = action.payload
    },
    setShowBrandCreation: (state, action: PayloadAction<boolean>) => {
      state.showBrandCreation = action.payload
    },
    setShowAlerts: (state, action: PayloadAction<boolean>) => {
      state.showAlerts = action.payload
    },
    setShowSearch: (state, action: PayloadAction<boolean>) => {
      state.showSearch = action.payload
    },
    setShowFilters: (state, action: PayloadAction<boolean>) => {
      state.showFilters = action.payload
    },
    setShowSearchResults: (state, action: PayloadAction<boolean>) => {
      state.showSearchResults = action.payload
    }
  }
})

export const { 
  setActiveTab, 
  toggleSidebar, 
  setTheme, 
  addNotification, 
  removeNotification, 
  clearNotifications,
  setShowOnboarding,
  setShowBrandCreation,
  setShowAlerts,
  setShowSearch,
  setShowFilters,
  setShowSearchResults
} = uiSlice.actions
export default uiSlice.reducer
