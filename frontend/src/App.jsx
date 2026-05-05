import React, { useState } from 'react';
import { Provider } from 'react-redux';
import { ThemeProvider, CssBaseline } from '@mui/material';
import {
  AppBar, Toolbar, Typography, Box, Container,
  Tabs, Tab, Drawer, IconButton, useMediaQuery
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import TableChartIcon from '@mui/icons-material/TableChart';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import MenuIcon from '@mui/icons-material/Menu';
import BarChartIcon from '@mui/icons-material/BarChart';
import { store } from './store';
import theme from './theme';
import SummaryCards from './components/charts/SummaryCards';
import {
  ProductsPerCategoryChart,
  TopReviewedChart,
  DiscountDistributionChart,
  CategoryAvgRatingChart,
} from './components/charts/AnalyticsCharts';
import ProductsTable from './components/table/ProductsTable';
import FileUpload from './components/upload/FileUpload';
import { Grid } from '@mui/material';

const TABS = [
  { label: 'Overview', icon: <DashboardIcon /> },
  { label: 'Analytics', icon: <BarChartIcon /> },
  { label: 'Products', icon: <TableChartIcon /> },
  { label: 'Import Data', icon: <UploadFileIcon /> },
];

const Dashboard = () => {
  const [tab, setTab] = useState(0);
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="sticky" elevation={0} sx={{ bgcolor: 'primary.dark' }}>
        <Toolbar>
          <BarChartIcon sx={{ mr: 1.5 }} />
          <Typography variant="h6" fontWeight={700} sx={{ flexGrow: 1 }}>
            Product Analytics Dashboard
          </Typography>
          <Tabs
            value={tab}
            onChange={(_, v) => setTab(v)}
            textColor="inherit"
            indicatorColor="secondary"
            sx={{ display: { xs: 'none', md: 'flex' } }}
          >
            {TABS.map((t, i) => (
              <Tab key={i} label={t.label} icon={t.icon} iconPosition="start" sx={{ minHeight: 64 }} />
            ))}
          </Tabs>
        </Toolbar>
        {/* Mobile tabs */}
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          textColor="inherit"
          indicatorColor="secondary"
          variant="scrollable"
          scrollButtons="auto"
          sx={{ display: { xs: 'flex', md: 'none' }, bgcolor: 'primary.main' }}
        >
          {TABS.map((t, i) => (
            <Tab key={i} label={t.label} sx={{ fontSize: 12, minWidth: 80 }} />
          ))}
        </Tabs>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 3, flex: 1 }}>
        {/* Overview Tab */}
        {tab === 0 && (
          <Box>
            <Typography variant="h5" fontWeight={700} mb={3}>Overview</Typography>
            <SummaryCards />
            <Grid container spacing={3} mt={0}>
              <Grid item xs={12} md={6}>
                <ProductsPerCategoryChart />
              </Grid>
              <Grid item xs={12} md={6}>
                <CategoryAvgRatingChart />
              </Grid>
            </Grid>
          </Box>
        )}

        {/* Analytics Tab */}
        {tab === 1 && (
          <Box>
            <Typography variant="h5" fontWeight={700} mb={3}>Analytics</Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <ProductsPerCategoryChart />
              </Grid>
              <Grid item xs={12} md={6}>
                <TopReviewedChart />
              </Grid>
              <Grid item xs={12} md={6}>
                <DiscountDistributionChart />
              </Grid>
              <Grid item xs={12} md={6}>
                <CategoryAvgRatingChart />
              </Grid>
            </Grid>
          </Box>
        )}

        {/* Products Table Tab */}
        {tab === 2 && (
          <Box>
            <Typography variant="h5" fontWeight={700} mb={3}>Products</Typography>
            <ProductsTable />
          </Box>
        )}

        {/* Import Tab */}
        {tab === 3 && (
          <Box maxWidth={600} mx="auto">
            <Typography variant="h5" fontWeight={700} mb={3}>Import Data</Typography>
            <FileUpload />
          </Box>
        )}
      </Container>

      <Box component="footer" sx={{ bgcolor: 'primary.dark', color: 'white', py: 2, textAlign: 'center' }}>
        <Typography variant="body2" color="rgba(255,255,255,0.7)">
          Product Analytics Dashboard © {new Date().getFullYear()}
        </Typography>
      </Box>
    </Box>
  );
};

const App = () => (
  <Provider store={store}>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Dashboard />
    </ThemeProvider>
  </Provider>
);

export default App;
