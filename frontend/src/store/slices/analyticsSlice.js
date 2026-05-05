import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/client';

export const fetchSummary = createAsyncThunk('analytics/fetchSummary', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/products/analytics/summary');
    return data.data;
  } catch (err) { return rejectWithValue(err.message); }
});

export const fetchProductsPerCategory = createAsyncThunk('analytics/fetchProductsPerCategory', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/products/analytics/products-per-category');
    return data.data;
  } catch (err) { return rejectWithValue(err.message); }
});

export const fetchTopReviewed = createAsyncThunk('analytics/fetchTopReviewed', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/products/analytics/top-reviewed');
    return data.data;
  } catch (err) { return rejectWithValue(err.message); }
});

export const fetchDiscountDistribution = createAsyncThunk('analytics/fetchDiscountDistribution', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/products/analytics/discount-distribution');
    return data.data;
  } catch (err) { return rejectWithValue(err.message); }
});

export const fetchCategoryAvgRating = createAsyncThunk('analytics/fetchCategoryAvgRating', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/products/analytics/category-avg-rating');
    return data.data;
  } catch (err) { return rejectWithValue(err.message); }
});

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState: {
    summary: null,
    productsPerCategory: [],
    topReviewed: [],
    discountDistribution: [],
    categoryAvgRating: [],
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
      .addCase(fetchSummary.fulfilled, (state, action) => { state.loading = false; state.summary = action.payload; })
      .addCase(fetchProductsPerCategory.fulfilled, (state, action) => { state.productsPerCategory = action.payload; })
      .addCase(fetchTopReviewed.fulfilled, (state, action) => { state.topReviewed = action.payload; })
      .addCase(fetchDiscountDistribution.fulfilled, (state, action) => { state.discountDistribution = action.payload; })
      .addCase(fetchCategoryAvgRating.fulfilled, (state, action) => { state.categoryAvgRating = action.payload; });
  },
});

export default analyticsSlice.reducer;
