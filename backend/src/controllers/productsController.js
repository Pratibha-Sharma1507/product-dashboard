const pool = require('../config/database');
const XLSX = require('xlsx');
const { validationResult } = require('express-validator');

// Helper: parse numeric values from strings like "₹399" or "64%"
const parsePrice = (val) => {
  if (val == null || val === '') return null;
  const cleaned = String(val).replace(/[₹,\s]/g, '').trim();
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
};

const parseDiscount = (val) => {
  if (val == null || val === '') return null;
  const cleaned = String(val).replace(/%/g, '').trim();
  const num = parseFloat(cleaned);
  if (isNaN(num)) return null;
  return num > 1 ? num / 100 : num;
};

const parseRating = (val) => {
  if (val == null || val === '') return null;
  const num = parseFloat(String(val).trim());
  return isNaN(num) ? null : num;
};

const parseRatingCount = (val) => {
  if (val == null || val === '') return null;
  const cleaned = String(val).replace(/,/g, '').trim();
  const num = parseInt(cleaned, 10);
  return isNaN(num) ? null : num;
};

const parseCategory = (category) => {
  if (!category) return { main_category: null, sub_category: null };
  const parts = String(category).split('|');
  return {
    main_category: parts[0]?.trim() || null,
    sub_category: parts[1]?.trim() || null,
  };
};

// POST /api/products/import
const importProducts = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }

  try {
    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

    if (rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Excel file is empty or has no data rows' });
    }

    // Detect header row - first row might be "amazon" placeholder
    let dataRows = rows;
    // Check if first row is the real header embedded as data
    const firstRow = rows[0];
    const keys = Object.keys(firstRow);
    if (keys[0] === 'amazon' || String(firstRow[keys[0]]).toLowerCase() === 'product_id') {
      // Re-read with header at row 2
      const rowsWithHeader = XLSX.utils.sheet_to_json(sheet, { defval: '', range: 1 });
      if (rowsWithHeader.length > 0) dataRows = rowsWithHeader;
    }

    let inserted = 0;
    let skipped = 0;
    const errors = [];

    for (const row of dataRows) {
      const product_id = String(row['product_id'] || row['amazon'] || '').trim();
      const product_name = String(row['product_name'] || row['Unnamed: 1'] || '').trim();

      if (!product_id || product_id === 'product_id') {
        skipped++;
        continue;
      }

      const category = String(row['category'] || row['Unnamed: 2'] || '').trim();
      const { main_category, sub_category } = parseCategory(category);
      const discounted_price = parsePrice(row['discounted_price'] || row['Unnamed: 3']);
      const actual_price = parsePrice(row['actual_price'] || row['Unnamed: 4']);
      const discount_percentage = parseDiscount(row['discount_percentage'] || row['Unnamed: 5']);
      const rating = parseRating(row['rating'] || row['Unnamed: 6']);
      const rating_count = parseRatingCount(row['rating_count'] || row['Unnamed: 7']);
      const about_product = String(row['about_product'] || row['Unnamed: 8'] || '').trim();
      const user_name = String(row['user_name'] || row['Unnamed: 9'] || '').trim();
      const review_title = String(row['review_title'] || row['Unnamed: 10'] || '').trim();
      const review_content = String(row['review_content'] || row['Unnamed: 11'] || '').trim();

      try {
        await pool.query(
          `INSERT INTO products
            (product_id, product_name, category, main_category, sub_category,
             discounted_price, actual_price, discount_percentage, rating, rating_count,
             about_product, user_name, review_title, review_content)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
           ON CONFLICT (product_id) DO UPDATE SET
             product_name = EXCLUDED.product_name,
             category = EXCLUDED.category,
             main_category = EXCLUDED.main_category,
             sub_category = EXCLUDED.sub_category,
             discounted_price = EXCLUDED.discounted_price,
             actual_price = EXCLUDED.actual_price,
             discount_percentage = EXCLUDED.discount_percentage,
             rating = EXCLUDED.rating,
             rating_count = EXCLUDED.rating_count,
             about_product = EXCLUDED.about_product,
             user_name = EXCLUDED.user_name,
             review_title = EXCLUDED.review_title,
             review_content = EXCLUDED.review_content,
             updated_at = NOW()`,
          [product_id, product_name, category, main_category, sub_category,
           discounted_price, actual_price, discount_percentage, rating, rating_count,
           about_product, user_name, review_title, review_content]
        );
        inserted++;
      } catch (rowErr) {
        errors.push({ product_id, error: rowErr.message });
        skipped++;
      }
    }

    res.json({
      success: true,
      message: `Import complete. ${inserted} products imported/updated, ${skipped} skipped.`,
      stats: { inserted, skipped, errors: errors.slice(0, 10) },
    });
  } catch (err) {
    console.error('Import error:', err);
    res.status(500).json({ success: false, message: 'Failed to process file', error: err.message });
  }
};

// GET /api/products
const getProducts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      category = '',
      min_rating = '',
      max_rating = '',
      sort_by = 'id',
      sort_order = 'ASC',
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const params = [];
    const conditions = [];

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`product_name ILIKE $${params.length}`);
    }
    if (category) {
      params.push(category);
      conditions.push(`main_category = $${params.length}`);
    }
    if (min_rating) {
      params.push(parseFloat(min_rating));
      conditions.push(`rating >= $${params.length}`);
    }
    if (max_rating) {
      params.push(parseFloat(max_rating));
      conditions.push(`rating <= $${params.length}`);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const allowedSorts = ['id', 'product_name', 'rating', 'rating_count', 'discounted_price', 'discount_percentage'];
    const safeSortBy = allowedSorts.includes(sort_by) ? sort_by : 'id';
    const safeSortOrder = sort_order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const countResult = await pool.query(`SELECT COUNT(*) FROM products ${where}`, params);
    const total = parseInt(countResult.rows[0].count);

    params.push(parseInt(limit));
    params.push(offset);

    const result = await pool.query(
      `SELECT id, product_id, product_name, category, main_category, sub_category,
              discounted_price, actual_price, discount_percentage, rating, rating_count,
              review_title, created_at
       FROM products ${where}
       ORDER BY ${safeSortBy} ${safeSortOrder}
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    res.json({
      success: true,
      data: result.rows,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (err) {
    console.error('Get products error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch products', error: err.message });
  }
};

// GET /api/products/:id
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch product', error: err.message });
  }
};

// GET /api/analytics/products-per-category
const getProductsPerCategory = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT main_category AS category, COUNT(*) AS count
      FROM products
      WHERE main_category IS NOT NULL
      GROUP BY main_category
      ORDER BY count DESC
      LIMIT 15
    `);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/analytics/top-reviewed
const getTopReviewedProducts = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const result = await pool.query(`
      SELECT product_name, rating_count, rating, main_category
      FROM products
      WHERE rating_count IS NOT NULL
      ORDER BY rating_count DESC
      LIMIT $1
    `, [parseInt(limit)]);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/analytics/discount-distribution
const getDiscountDistribution = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        CASE
          WHEN discount_percentage < 0.1 THEN '0-10%'
          WHEN discount_percentage < 0.2 THEN '10-20%'
          WHEN discount_percentage < 0.3 THEN '20-30%'
          WHEN discount_percentage < 0.4 THEN '30-40%'
          WHEN discount_percentage < 0.5 THEN '40-50%'
          WHEN discount_percentage < 0.6 THEN '50-60%'
          WHEN discount_percentage < 0.7 THEN '60-70%'
          WHEN discount_percentage < 0.8 THEN '70-80%'
          ELSE '80%+'
        END AS bucket,
        COUNT(*) AS count
      FROM products
      WHERE discount_percentage IS NOT NULL
      GROUP BY bucket
      ORDER BY MIN(discount_percentage)
    `);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/analytics/category-avg-rating
const getCategoryAvgRating = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT main_category AS category,
             ROUND(AVG(rating)::numeric, 2) AS avg_rating,
             COUNT(*) AS product_count
      FROM products
      WHERE main_category IS NOT NULL AND rating IS NOT NULL
      GROUP BY main_category
      ORDER BY avg_rating DESC
      LIMIT 15
    `);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/analytics/summary
const getSummary = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        COUNT(*) AS total_products,
        ROUND(AVG(rating)::numeric, 2) AS avg_rating,
        SUM(rating_count) AS total_reviews,
        ROUND(AVG(discount_percentage * 100)::numeric, 1) AS avg_discount_pct,
        COUNT(DISTINCT main_category) AS total_categories
      FROM products
    `);
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/categories
const getCategories = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT DISTINCT main_category AS category
      FROM products
      WHERE main_category IS NOT NULL AND main_category != ''
      ORDER BY main_category
    `);
    res.json({ success: true, data: result.rows.map((r) => r.category) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  importProducts,
  getProducts,
  getProductById,
  getProductsPerCategory,
  getTopReviewedProducts,
  getDiscountDistribution,
  getCategoryAvgRating,
  getSummary,
  getCategories,
};
