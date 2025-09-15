import { configureStore } from '@reduxjs/toolkit'
import { persistStore, persistReducer } from 'redux-persist'
import storage from 'redux-persist/lib/storage'
import { setupListeners } from '@reduxjs/toolkit/query'
import rootReducer from './rootReducer'
import { promptApi } from '@/features/prompt-management/services/promptApi'

const persistConfig = {
  key: 'mentions-so-clone',
  storage,
  whitelist: ['auth', 'ui', 'workspace'],
  blacklist: ['promptApi']
}

const persistedReducer = persistReducer(persistConfig, rootReducer)

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE']
      }
    }).concat(promptApi.middleware),
  devTools: import.meta.env.DEV
})

setupListeners(store.dispatch)

export const persistor = persistStore(store)
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
