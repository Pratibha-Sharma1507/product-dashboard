const express = require('express');
const multer = require('multer');
const router = express.Router();
const {
  importProducts,
  getProducts,
  getProductById,
  getProductsPerCategory,
  getTopReviewedProducts,
  getDiscountDistribution,
  getCategoryAvgRating,
  getSummary,
  getCategories,
} = require('../controllers/productsController');

// Multer config - store in memory, 20MB limit
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv',
    ];
    if (allowed.includes(file.mimetype) || file.originalname.match(/\.(xlsx|xls|csv)$/i)) {
      cb(null, true);
    } else {
      cb(new Error('Only Excel (.xlsx, .xls) and CSV files are allowed'));
    }
  },
});

// Products
router.post('/import', upload.single('file'), importProducts);
router.get('/', getProducts);
router.get('/categories', getCategories);

// Analytics
router.get('/analytics/summary', getSummary);
router.get('/analytics/products-per-category', getProductsPerCategory);
router.get('/analytics/top-reviewed', getTopReviewedProducts);
router.get('/analytics/discount-distribution', getDiscountDistribution);
router.get('/analytics/category-avg-rating', getCategoryAvgRating);

// Single product (must be last to avoid conflicts)
router.get('/:id', getProductById);

module.exports = router;
