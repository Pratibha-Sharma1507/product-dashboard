import React, { useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Button, Typography, Paper, LinearProgress,
  Alert, Collapse, Chip, Stack
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { uploadFile, resetUpload } from '../../store/slices/uploadSlice';
import { fetchProducts, fetchCategories } from '../../store/slices/productsSlice';
import { fetchSummary, fetchProductsPerCategory, fetchTopReviewed, fetchDiscountDistribution, fetchCategoryAvgRating } from '../../store/slices/analyticsSlice';

const FileUpload = () => {
  const dispatch = useDispatch();
  const { loading, success, error, result } = useSelector((s) => s.upload);
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const refreshAll = () => {
    dispatch(fetchProducts({ page: 1, limit: 20 }));
    dispatch(fetchCategories());
    dispatch(fetchSummary());
    dispatch(fetchProductsPerCategory());
    dispatch(fetchTopReviewed());
    dispatch(fetchDiscountDistribution());
    dispatch(fetchCategoryAvgRating());
  };

  const handleFile = useCallback((file) => {
    if (!file) return;
    const allowed = ['.xlsx', '.xls', '.csv'];
    const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    if (!allowed.includes(ext)) {
      alert('Please upload an Excel (.xlsx, .xls) or CSV file');
      return;
    }
    setSelectedFile(file);
    dispatch(resetUpload());
  }, [dispatch]);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    const result = await dispatch(uploadFile(selectedFile));
    if (uploadFile.fulfilled.match(result)) {
      setSelectedFile(null);
      refreshAll();
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    dispatch(resetUpload());
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>Import Data</Typography>

      <Box
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        sx={{
          border: '2px dashed',
          borderColor: dragOver ? 'primary.main' : 'divider',
          borderRadius: 2,
          p: 4,
          textAlign: 'center',
          bgcolor: dragOver ? 'primary.50' : 'grey.50',
          cursor: 'pointer',
          transition: 'all 0.2s',
          '&:hover': { borderColor: 'primary.main', bgcolor: 'primary.50' },
        }}
        onClick={() => !selectedFile && document.getElementById('file-input').click()}
      >
        <CloudUploadIcon sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
        <Typography variant="body1" fontWeight={500}>
          {selectedFile ? selectedFile.name : 'Drag & drop or click to upload'}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Supports .xlsx, .xls, .csv files (max 20MB)
        </Typography>
        <input
          id="file-input"
          type="file"
          accept=".xlsx,.xls,.csv"
          style={{ display: 'none' }}
          onChange={(e) => handleFile(e.target.files[0])}
        />
      </Box>

      {loading && <LinearProgress sx={{ mt: 2, borderRadius: 1 }} />}

      <Collapse in={!!success}>
        <Alert
          severity="success"
          icon={<CheckCircleIcon />}
          sx={{ mt: 2 }}
          action={<Button size="small" onClick={handleReset}>Upload Another</Button>}
        >
          <Typography variant="body2" fontWeight={600}>{result?.message}</Typography>
          {result?.stats && (
            <Stack direction="row" spacing={1} mt={0.5}>
              <Chip size="small" label={`${result.stats.inserted} imported`} color="success" />
              <Chip size="small" label={`${result.stats.skipped} skipped`} />
            </Stack>
          )}
        </Alert>
      </Collapse>

      <Collapse in={!!error}>
        <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>
      </Collapse>

      {selectedFile && !success && (
        <Stack direction="row" spacing={2} mt={2}>
          <Button variant="contained" onClick={handleUpload} disabled={loading} fullWidth>
            {loading ? 'Uploading…' : 'Upload & Import'}
          </Button>
          <Button variant="outlined" onClick={handleReset} disabled={loading}>Cancel</Button>
        </Stack>
      )}
    </Paper>
  );
};

export default FileUpload;
