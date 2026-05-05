import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Grid, Card, CardContent, Typography, Box, Skeleton } from '@mui/material';
import InventoryIcon from '@mui/icons-material/Inventory';
import StarIcon from '@mui/icons-material/Star';
import RateReviewIcon from '@mui/icons-material/RateReview';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import CategoryIcon from '@mui/icons-material/Category';
import { fetchSummary } from '../../store/slices/analyticsSlice';

const StatCard = ({ icon, label, value, color }) => (
  <Card>
    <CardContent>
      <Box display="flex" alignItems="center" gap={2}>
        <Box
          sx={{
            width: 52, height: 52, borderRadius: 2,
            bgcolor: `${color}.50`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          {React.cloneElement(icon, { sx: { color: `${color}.main`, fontSize: 28 } })}
        </Box>
        <Box>
          <Typography variant="body2" color="text.secondary">{label}</Typography>
          <Typography variant="h5" fontWeight={700}>{value ?? '—'}</Typography>
        </Box>
      </Box>
    </CardContent>
  </Card>
);

const SummaryCards = () => {
  const dispatch = useDispatch();
  const { summary, loading } = useSelector((s) => s.analytics);

  useEffect(() => { dispatch(fetchSummary()); }, [dispatch]);

  if (loading && !summary) {
    return (
      <Grid container spacing={3}>
        {[...Array(5)].map((_, i) => (
          <Grid item xs={12} sm={6} md={4} lg={2.4} key={i}>
            <Skeleton variant="rounded" height={100} />
          </Grid>
        ))}
      </Grid>
    );
  }

  const stats = [
    { icon: <InventoryIcon />, label: 'Total Products', value: Number(summary?.total_products || 0).toLocaleString(), color: 'primary' },
    { icon: <StarIcon />, label: 'Avg Rating', value: summary?.avg_rating, color: 'warning' },
    { icon: <RateReviewIcon />, label: 'Total Reviews', value: Number(summary?.total_reviews || 0).toLocaleString(), color: 'success' },
    { icon: <LocalOfferIcon />, label: 'Avg Discount', value: summary?.avg_discount_pct ? `${summary.avg_discount_pct}%` : '—', color: 'secondary' },
    { icon: <CategoryIcon />, label: 'Categories', value: summary?.total_categories, color: 'info' },
  ];

  return (
    <Grid container spacing={3}>
      {stats.map((s) => (
        <Grid item xs={12} sm={6} md={4} lg={2.4} key={s.label}>
          <StatCard {...s} />
        </Grid>
      ))}
    </Grid>
  );
};

export default SummaryCards;
