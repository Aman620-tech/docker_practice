import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
    getSummaryApi,
    getByCategoryApi,
    getMonthlyTrendApi,
    getRecentApi,
} from '../../api/analyticsApi';

export const fetchSummary = createAsyncThunk(
    'analytics/fetchSummary',
    async (_, { rejectWithValue }) => {
        try {
            const res = await getSummaryApi();
            return res.data.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || 'Failed');
        }
    }
);

export const fetchByCategory = createAsyncThunk(
    'analytics/fetchByCategory',
    async (params, { rejectWithValue }) => {
        try {
            const res = await getByCategoryApi(params);
            return res.data.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || 'Failed');
        }
    }
);

export const fetchMonthlyTrend = createAsyncThunk(
    'analytics/fetchTrend',
    async (_, { rejectWithValue }) => {
        try {
            const res = await getMonthlyTrendApi();
            return res.data.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || 'Failed');
        }
    }
);

export const fetchRecent = createAsyncThunk(
    'analytics/fetchRecent',
    async (limit = 5, { rejectWithValue }) => {
        try {
            const res = await getRecentApi(limit);
            return res.data.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || 'Failed');
        }
    }
);

const analyticsSlice = createSlice({
    name: 'analytics',
    initialState: {
        summary: { income: { total: 0, count: 0 }, expense: { total: 0, count: 0 }, balance: 0 },
        byCategory: { income: [], expense: [] },
        trend: [],
        recent: [],
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        const pending = (state) => { state.loading = true; state.error = null; };
        const rejected = (state, action) => { state.loading = false; state.error = action.payload; };

        builder
            .addCase(fetchSummary.pending, pending)
            .addCase(fetchSummary.rejected, rejected)
            .addCase(fetchSummary.fulfilled, (state, action) => {
                state.loading = false;
                state.summary = action.payload;
            })

            .addCase(fetchByCategory.pending, pending)
            .addCase(fetchByCategory.rejected, rejected)
            .addCase(fetchByCategory.fulfilled, (state, action) => {
                state.loading = false;
                state.byCategory = action.payload;
            })

            .addCase(fetchMonthlyTrend.pending, pending)
            .addCase(fetchMonthlyTrend.rejected, rejected)
            .addCase(fetchMonthlyTrend.fulfilled, (state, action) => {
                state.loading = false;
                state.trend = action.payload;
            })

            .addCase(fetchRecent.pending, pending)
            .addCase(fetchRecent.rejected, rejected)
            .addCase(fetchRecent.fulfilled, (state, action) => {
                state.loading = false;
                state.recent = action.payload;
            });
    },
});

export const selectSummary = (state) => state.analytics.summary;
export const selectByCategory = (state) => state.analytics.byCategory;
export const selectTrend = (state) => state.analytics.trend;
export const selectRecent = (state) => state.analytics.recent;
export const selectAnalyticsLoading = (state) => state.analytics.loading;

export default analyticsSlice.reducer;