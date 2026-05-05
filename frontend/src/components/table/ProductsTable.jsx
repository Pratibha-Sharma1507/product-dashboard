import React, { useEffect, useCallback, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Paper, Typography, TextField, Select, MenuItem,
  FormControl, InputLabel, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TablePagination,
  TableSortLabel, Chip, Stack, InputAdornment, Skeleton,
  Alert, Rating, IconButton, Tooltip, Collapse
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import ClearIcon from '@mui/icons-material/Clear';
import { fetchProducts, fetchCategories, setFilters, setPage, setSort } from '../../store/slices/productsSlice';
import { debounce } from '../../utils/debounce';

const RATING_OPTIONS = [
  { label: 'All Ratings', min: '', max: '' },
  { label: '4+ Stars', min: '4', max: '' },
  { label: '3–4 Stars', min: '3', max: '4' },
  { label: 'Below 3', min: '', max: '3' },
];

const ProductsTable = () => {
  const dispatch = useDispatch();
  const { items, categories, pagination, filters, sortBy, sortOrder, loading, error } = useSelector((s) => s.products);
  const [showFilters, setShowFilters] = useState(true);
  const [searchInput, setSearchInput] = useState('');

  useEffect(() => { dispatch(fetchCategories()); }, [dispatch]);

  const loadProducts = useCallback(() => {
    dispatch(fetchProducts({
      page: pagination.page,
      limit: pagination.limit,
      ...filters,
      sort_by: sortBy,
      sort_order: sortOrder,
    }));
  }, [dispatch, pagination.page, pagination.limit, filters, sortBy, sortOrder]);

  useEffect(() => { loadProducts(); }, [loadProducts]);

  const debouncedSearch = useCallback(
    debounce((val) => dispatch(setFilters({ search: val })), 400),
    [dispatch]
  );

  const handleSearchChange = (e) => {
    setSearchInput(e.target.value);
    debouncedSearch(e.target.value);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    dispatch(setFilters({ search: '' }));
  };

  const handleCategoryChange = (e) => dispatch(setFilters({ category: e.target.value }));

  const handleRatingFilterChange = (e) => {
    const opt = RATING_OPTIONS.find((o) => o.label === e.target.value);
    if (opt) dispatch(setFilters({ min_rating: opt.min, max_rating: opt.max }));
  };

  const currentRatingLabel = RATING_OPTIONS.find(
    (o) => o.min === filters.min_rating && o.max === filters.max_rating
  )?.label || 'All Ratings';

  const handleSort = (col) => {
    const isAsc = sortBy === col && sortOrder === 'ASC';
    dispatch(setSort({ sortBy: col, sortOrder: isAsc ? 'DESC' : 'ASC' }));
  };

  const handleChangePage = (_, newPage) => dispatch(setPage(newPage + 1));

  const columns = [
    { id: 'product_name', label: 'Product Name', sortable: true, minWidth: 280 },
    { id: 'main_category', label: 'Category', sortable: false, minWidth: 140 },
    { id: 'rating', label: 'Rating', sortable: true, minWidth: 140 },
    { id: 'rating_count', label: 'Reviews', sortable: true, minWidth: 100 },
    { id: 'discounted_price', label: 'Price (₹)', sortable: true, minWidth: 100 },
    { id: 'discount_percentage', label: 'Discount', sortable: true, minWidth: 100 },
  ];

  return (
    <Paper sx={{ mt: 0 }}>
      {/* Toolbar */}
      <Box p={2} display="flex" alignItems="center" gap={2} flexWrap="wrap">
        <Typography variant="h6" sx={{ flexGrow: 1 }}>Products</Typography>
        <Chip label={`${pagination.total.toLocaleString()} total`} size="small" color="primary" />
        <Tooltip title="Toggle Filters">
          <IconButton onClick={() => setShowFilters((v) => !v)}>
            <FilterListIcon />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Filters */}
      <Collapse in={showFilters}>
        <Box px={2} pb={2}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              size="small"
              placeholder="Search product name…"
              value={searchInput}
              onChange={handleSearchChange}
              sx={{ minWidth: 260 }}
              InputProps={{
                startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>,
                endAdornment: searchInput && (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={handleClearSearch}><ClearIcon fontSize="small" /></IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel>Category</InputLabel>
              <Select value={filters.category} label="Category" onChange={handleCategoryChange}>
                <MenuItem value="">All Categories</MenuItem>
                {categories.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel>Rating</InputLabel>
              <Select value={currentRatingLabel} label="Rating" onChange={handleRatingFilterChange}>
                {RATING_OPTIONS.map((o) => <MenuItem key={o.label} value={o.label}>{o.label}</MenuItem>)}
              </Select>
            </FormControl>
          </Stack>
        </Box>
      </Collapse>

      {error && <Alert severity="error" sx={{ mx: 2, mb: 2 }}>{error}</Alert>}

      <TableContainer>
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              {columns.map((col) => (
                <TableCell
                  key={col.id}
                  sx={{ minWidth: col.minWidth, fontWeight: 700, bgcolor: 'grey.50' }}
                >
                  {col.sortable ? (
                    <TableSortLabel
                      active={sortBy === col.id}
                      direction={sortBy === col.id ? sortOrder.toLowerCase() : 'asc'}
                      onClick={() => handleSort(col.id)}
                    >
                      {col.label}
                    </TableSortLabel>
                  ) : col.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading
              ? [...Array(10)].map((_, i) => (
                  <TableRow key={i}>
                    {columns.map((c) => (
                      <TableCell key={c.id}><Skeleton /></TableCell>
                    ))}
                  </TableRow>
                ))
              : items.map((row) => (
                  <TableRow key={row.id} hover>
                    <TableCell>
                      <Tooltip title={row.product_name}>
                        <Typography variant="body2" noWrap sx={{ maxWidth: 280 }}>
                          {row.product_name}
                        </Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={row.main_category?.slice(0, 18) || '—'}
                        size="small"
                        variant="outlined"
                        color="primary"
                      />
                    </TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <Rating value={parseFloat(row.rating) || 0} precision={0.1} size="small" readOnly />
                        <Typography variant="caption">{row.rating}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{Number(row.rating_count || 0).toLocaleString()}</TableCell>
                    <TableCell>₹{Number(row.discounted_price || 0).toLocaleString()}</TableCell>
                    <TableCell>
                      <Chip
                        label={row.discount_percentage ? `${Math.round(row.discount_percentage * 100)}%` : '—'}
                        size="small"
                        color={row.discount_percentage > 0.5 ? 'error' : 'default'}
                      />
                    </TableCell>
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={pagination.total}
        page={pagination.page - 1}
        onPageChange={handleChangePage}
        rowsPerPage={pagination.limit}
        rowsPerPageOptions={[20]}
      />
    </Paper>
  );
};

export default ProductsTable;
