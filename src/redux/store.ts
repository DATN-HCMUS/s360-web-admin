import { configureStore } from '@reduxjs/toolkit';
// Removed authReducer
import adminAuthReducer from './slices/adminAuthSlice';
import uiReducer from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    adminAuth: adminAuthReducer,
    ui: uiReducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types
        ignoredActions: ['persist/PERSIST']
      }
    })
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
