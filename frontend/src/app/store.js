import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import transactionReducer from '../features/transactions/transactionSlice';
import categoryReducer from '../features/categories/categorySlice';
import analyticsReducer from '../features/analytics/analyticsSlice';

const store = configureStore({
    reducer: {
        auth: authReducer,
        transactions: transactionReducer,
        categories: categoryReducer,
        analytics: analyticsReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                // Ignore these action types for date objects
                ignoredActions: ['transactions/fetch/fulfilled'],
            },
        }),
});

export default store;