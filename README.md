# Product Ratings & Review Analytics Dashboard

A full-stack dashboard for analyzing Amazon product ratings and reviews — built with **Node.js + Express + PostgreSQL** (backend) and **React + MUI + Recharts + Redux Toolkit** (frontend).

---

## Features

- 📤 **Excel / CSV import** via drag-and-drop or file picker  
- 📊 **4 interactive charts**: Products per Category, Top Reviewed Products, Discount Distribution, Category-wise Avg Rating  
- 🗂️ **Products table** with pagination, column sorting, search by name, filter by category & rating  
- 📈 **Summary KPI cards**: Total Products, Avg Rating, Total Reviews, Avg Discount, Category Count  
- 🔄 **Redux Toolkit** for all state management and API calls  
- ✅ Validation, error handling, and loading indicators throughout  

---

## Tech Stack

| Layer     | Technology |
|-----------|------------|
| Backend   | Node.js, Express, PostgreSQL, Multer, XLSX |
| Frontend  | React 18, MUI v5, Recharts, Redux Toolkit, Axios |

---

## Prerequisites

- **Node.js** v18+ and **npm** v9+
- **PostgreSQL** v14+

---

## Quick Start

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd product-dashboard
```

---

### 2. Set up the Database

```bash
# Log into PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE product_dashboard;
\q
```

---

### 3. Configure & start the Backend

```bash
cd backend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your PostgreSQL credentials:
#   DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD

# Start the server (tables are auto-created on first run)
npm run dev      # development (nodemon)
# or
npm start        # production
```

The API will be available at **http://localhost:5000**

---

### 4. Configure & start the Frontend

```bash
cd ../frontend

# Install dependencies
npm install

# Set up environment variables (optional - defaults work out of the box)
cp .env.example .env

# Start the React dev server
npm start
```

The app will open at **http://localhost:3000**

---

## API Reference

### Products

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/products/import` | Upload Excel/CSV file (multipart `file` field) |
| `GET`  | `/api/products` | Get paginated products with filters |
| `GET`  | `/api/products/:id` | Get single product by DB id |
| `GET`  | `/api/products/categories` | List all unique categories |

#### GET /api/products query params

| Param | Type | Description |
|-------|------|-------------|
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 20) |
| `search` | string | Search by product name |
| `category` | string | Filter by main category |
| `min_rating` | number | Minimum rating filter |
| `max_rating` | number | Maximum rating filter |
| `sort_by` | string | Column to sort by |
| `sort_order` | string | `ASC` or `DESC` |

### Analytics

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/products/analytics/summary` | KPI summary stats |
| `GET` | `/api/products/analytics/products-per-category` | Product count by category |
| `GET` | `/api/products/analytics/top-reviewed` | Top 10 products by review count |
| `GET` | `/api/products/analytics/discount-distribution` | Histogram of discount buckets |
| `GET` | `/api/products/analytics/category-avg-rating` | Average rating per category |

---

## Project Structure

```
product-dashboard/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js       # PostgreSQL pool
│   │   │   └── migrations.js     # Table creation
│   │   ├── controllers/
│   │   │   └── productsController.js
│   │   ├── routes/
│   │   │   └── products.js
│   │   └── index.js              # Express entry point
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── api/
    │   │   └── client.js          # Axios instance
    │   ├── components/
    │   │   ├── charts/
    │   │   │   ├── SummaryCards.jsx
    │   │   │   └── AnalyticsCharts.jsx
    │   │   ├── table/
    │   │   │   └── ProductsTable.jsx
    │   │   └── upload/
    │   │       └── FileUpload.jsx
    │   ├── store/
    │   │   ├── index.js
    │   │   └── slices/
    │   │       ├── productsSlice.js
    │   │       ├── analyticsSlice.js
    │   │       └── uploadSlice.js
    │   ├── utils/
    │   │   └── debounce.js
    │   ├── App.jsx
    │   ├── index.js
    │   └── theme.js
    ├── .env.example
    └── package.json
```

---

## Dataset

The reference dataset (`Assignment_2_Dataset.xlsx`) contains Amazon product data with:

- `product_id`, `product_name`, `category`
- `discounted_price`, `actual_price`, `discount_percentage`
- `rating`, `rating_count`
- `about_product`, `user_name`, `review_title`, `review_content`

Upload via the **Import Data** tab in the dashboard after starting both servers.

---

## Development Notes

- The backend auto-creates the `products` table on startup using `IF NOT EXISTS` — no manual migration needed.  
- Re-uploading the same file uses `ON CONFLICT (product_id) DO UPDATE` to upsert records safely.  
- The React dev server proxies API requests to `http://localhost:5000` via the `proxy` field in `package.json`.

---

## Submission Deadline

**Monday, 11th May 2026**
