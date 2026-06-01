import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
    getTransactionsApi,
    createTransactionApi,
    updateTransactionApi,
    deleteTransactionApi,
} from '../../api/transactionApi';

export const fetchTransactions = createAsyncThunk(
    'transactions/fetchAll',
    async (params, { rejectWithValue }) => {
        try {
            const res = await getTransactionsApi(params);
            return res.data.data; // { transactions, pagination }
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || 'Failed to fetch');
        }
    }
);

export const createTransaction = createAsyncThunk(
    'transactions/create',
    async (data, { rejectWithValue }) => {
        try {
            const res = await createTransactionApi(data);
            return res.data.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || 'Failed to create');
        }
    }
);

export const updateTransaction = createAsyncThunk(
    'transactions/update',
    async ({ id, data }, { rejectWithValue }) => {
        try {
            const res = await updateTransactionApi(id, data);
            return res.data.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || 'Failed to update');
        }
    }
);

export const deleteTransaction = createAsyncThunk(
    'transactions/delete',
    async (id, { rejectWithValue }) => {
        try {
            await deleteTransactionApi(id);
            return id;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || 'Failed to delete');
        }
    }
);

const transactionSlice = createSlice({
    name: 'transactions',
    initialState: {
        items: [],
        pagination: { total: 0, page: 1, limit: 10, totalPages: 0 },
        loading: false,
        error: null,
    },
    reducers: {
        clearTransactionError(state) { state.error = null; },
    },
    extraReducers: (builder) => {
        builder
            // Fetch
            .addCase(fetchTransactions.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(fetchTransactions.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload.transactions;
                state.pagination = action.payload.pagination;
            })
            .addCase(fetchTransactions.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Create — prepend to list
            .addCase(createTransaction.fulfilled, (state, action) => {
                state.items.unshift(action.payload);
                state.pagination.total += 1;
            })
            // Update — replace in list
            .addCase(updateTransaction.fulfilled, (state, action) => {
                const idx = state.items.findIndex((t) => t.id === action.payload.id);
                if (idx !== -1) state.items[idx] = action.payload;
            })
            // Delete — remove from list
            .addCase(deleteTransaction.fulfilled, (state, action) => {
                state.items = state.items.filter((t) => t.id !== action.payload);
                state.pagination.total -= 1;
            });
    },
});

export const { clearTransactionError } = transactionSlice.actions;

export const selectTransactions = (state) => state.transactions.items;
export const selectPagination = (state) => state.transactions.pagination;
export const selectTransactionLoad = (state) => state.transactions.loading;

export default transactionSlice.reducer;