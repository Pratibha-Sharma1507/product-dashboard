const pool = require('../config/database');

const createTables = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      product_id VARCHAR(50) UNIQUE NOT NULL,
      product_name TEXT NOT NULL,
      category TEXT,
      main_category VARCHAR(255),
      sub_category VARCHAR(255),
      discounted_price NUMERIC(12, 2),
      actual_price NUMERIC(12, 2),
      discount_percentage NUMERIC(5, 4),
      rating NUMERIC(3, 1),
      rating_count INTEGER,
      about_product TEXT,
      user_name TEXT,
      review_title TEXT,
      review_content TEXT,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_products_product_id ON products(product_id);
    CREATE INDEX IF NOT EXISTS idx_products_main_category ON products(main_category);
    CREATE INDEX IF NOT EXISTS idx_products_rating ON products(rating);
    CREATE INDEX IF NOT EXISTS idx_products_name ON products USING gin(to_tsvector('english', product_name));
  `;

  try {
    await pool.query(query);
    console.log('Database tables created/verified successfully');
  } catch (err) {
    console.error('Error creating tables:', err.message);
    throw err;
  }
};

module.exports = { createTables };
