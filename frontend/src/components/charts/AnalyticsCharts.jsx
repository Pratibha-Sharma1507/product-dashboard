import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Card, CardContent, CardHeader, Typography, Box, Skeleton, Alert } from '@mui/material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, Legend
} from 'recharts';
import {
  fetchProductsPerCategory,
  fetchTopReviewed,
  fetchDiscountDistribution,
  fetchCategoryAvgRating,
} from '../../store/slices/analyticsSlice';

const COLORS = ['#1565c0','#1976d2','#1e88e5','#2196f3','#42a5f5','#64b5f6','#f57c00','#ef6c00','#e65100','#2e7d32','#388e3c','#43a047','#7b1fa2','#8e24aa','#9c27b0'];

const ChartSkeleton = () => <Skeleton variant="rounded" height={320} />;

const ChartCard = ({ title, children, error }) => (
  <Card sx={{ height: '100%' }}>
    <CardHeader title={<Typography variant="h6">{title}</Typography>} />
    <CardContent sx={{ pb: '16px !important' }}>
      {error ? <Alert severity="error">{error}</Alert> : children}
    </CardContent>
  </Card>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <Box sx={{ bgcolor: 'white', border: '1px solid #e0e0e0', borderRadius: 2, p: 1.5, boxShadow: 3 }}>
      <Typography variant="body2" fontWeight={600}>{label}</Typography>
      {payload.map((p, i) => (
        <Typography key={i} variant="body2" color={p.color}>
          {p.name}: {typeof p.value === 'number' && p.value > 1000 ? p.value.toLocaleString() : p.value}
        </Typography>
      ))}
    </Box>
  );
};

export const ProductsPerCategoryChart = () => {
  const dispatch = useDispatch();
  const { productsPerCategory, loading, error } = useSelector((s) => s.analytics);

  useEffect(() => { dispatch(fetchProductsPerCategory()); }, [dispatch]);

  return (
    <ChartCard title="Products per Category" error={error}>
      {loading && !productsPerCategory.length ? <ChartSkeleton /> : (
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={productsPerCategory} layout="vertical" margin={{ left: 20, right: 20 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 12 }} />
            <YAxis
              type="category"
              dataKey="category"
              width={150}
              tick={{ fontSize: 11 }}
              tickFormatter={(v) => v?.length > 20 ? v.slice(0, 20) + '…' : v}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="count" name="Products" radius={[0, 4, 4, 0]}>
              {productsPerCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
};

export const TopReviewedChart = () => {
  const dispatch = useDispatch();
  const { topReviewed, loading, error } = useSelector((s) => s.analytics);

  useEffect(() => { dispatch(fetchTopReviewed()); }, [dispatch]);

  const data = topReviewed.map((p) => ({
    ...p,
    short_name: p.product_name?.length > 25 ? p.product_name.slice(0, 25) + '…' : p.product_name,
  }));

  return (
    <ChartCard title="Top 10 Reviewed Products" error={error}>
      {loading && !topReviewed.length ? <ChartSkeleton /> : (
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={data} layout="vertical" margin={{ left: 20, right: 20 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 12 }} tickFormatter={(v) => (v / 1000).toFixed(0) + 'k'} />
            <YAxis type="category" dataKey="short_name" width={180} tick={{ fontSize: 11 }} />
            <Tooltip content={<CustomTooltip />} formatter={(v) => [v.toLocaleString(), 'Reviews']} />
            <Bar dataKey="rating_count" name="Reviews" radius={[0, 4, 4, 0]}>
              {data.map((_, i) => <Cell key={i} fill={COLORS[(i + 4) % COLORS.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
};

export const DiscountDistributionChart = () => {
  const dispatch = useDispatch();
  const { discountDistribution, loading, error } = useSelector((s) => s.analytics);

  useEffect(() => { dispatch(fetchDiscountDistribution()); }, [dispatch]);

  return (
    <ChartCard title="Discount Distribution (Histogram)" error={error}>
      {loading && !discountDistribution.length ? <ChartSkeleton /> : (
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={discountDistribution} margin={{ left: 0, right: 20 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="bucket" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="count" name="Products" fill="#1565c0" radius={[4, 4, 0, 0]} barSize={40}>
              {discountDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
};

export const CategoryAvgRatingChart = () => {
  const dispatch = useDispatch();
  const { categoryAvgRating, loading, error } = useSelector((s) => s.analytics);

  useEffect(() => { dispatch(fetchCategoryAvgRating()); }, [dispatch]);

  const data = categoryAvgRating.map((r) => ({
    ...r,
    category: r.category?.length > 18 ? r.category.slice(0, 18) + '…' : r.category,
    avg_rating: parseFloat(r.avg_rating),
  }));

  return (
    <ChartCard title="Category-wise Average Rating" error={error}>
      {loading && !categoryAvgRating.length ? <ChartSkeleton /> : (
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={data} margin={{ left: 0, right: 20 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="category" tick={{ fontSize: 10 }} angle={-20} textAnchor="end" height={60} />
            <YAxis domain={[3, 5]} tick={{ fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="avg_rating" name="Avg Rating" radius={[4, 4, 0, 0]}>
              {data.map((_, i) => <Cell key={i} fill={COLORS[(i + 6) % COLORS.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
};
