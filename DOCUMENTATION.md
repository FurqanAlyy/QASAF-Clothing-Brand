# QASAF — Complete Project Documentation

> **Version:** 1.1.0 | **Stack:** Next.js 16 · MongoDB · Tailwind CSS · Zustand · JWT · Cloudinary
> **Author:** QASAF Development Team
> **Last Updated:** 2026

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Features](#2-features)
3. [Architecture & Folder Structure](#3-architecture--folder-structure)
4. [API Documentation](#4-api-documentation)
5. [Database Schema](#5-database-schema)
6. [Testing Documentation](#6-testing-documentation)
7. [User Manual](#7-user-manual)
8. [File-by-File Reference](#8-file-by-file-reference)
9. [Seeding Real Data](#9-seeding-real-data)
10. [Cloud Image Storage](#10-cloud-image-storage)
11. [Deployment Guide](#11-deployment-guide)

---

## 1. Introduction

**QASAF** is a full-stack, production-grade e-commerce platform built for a premium Pakistani clothing brand. It is designed to handle the complete shopping lifecycle — from product browsing and filtering to cart management, checkout, order tracking, and admin analytics.

### What it is

QASAF is a monolithic full-stack application built entirely with Next.js (App Router). The same codebase serves both the customer-facing storefront and the backend REST API. The frontend is rendered using a hybrid model — server components fetch data directly from MongoDB for SEO-sensitive pages (home, product listings), while client components handle interactive UI (cart, auth, filters).

### Why it was built this way

| Decision | Reason |
|---|---|
| Next.js App Router | Unified frontend + backend in one repo, built-in SSR/SSG, file-based routing |
| MongoDB + Mongoose | Flexible document schema for product variants, nested addresses, and order items |
| JWT (access + refresh) | Stateless, scalable authentication with automatic token rotation |
| Zustand | Lightweight global state for cart, auth, and wishlist without Redux boilerplate |
| Tailwind CSS | Rapid, consistent, responsive styling with dark mode support |
| next-themes | OS-level dark/light mode detection with user toggle |
| Cloudinary | Production image hosting with automatic format/quality optimization |

### Core Use Cases

- A customer visits the site, browses products by category, filters by size/price/color, views a product page, adds to cart, and places an order using COD, Easypaisa, JazzCash, or Card.
- An admin logs in to the admin dashboard, uploads product photos directly from their device, manages products and inventory, updates order statuses, and views sales analytics.

---

## 2. Features

### 2.1 Customer Features

#### Authentication
- Register with name, email, password (bcrypt hashed, 12 salt rounds)
- Login with email + password
- JWT access token (15-minute expiry) + refresh token (7-day expiry, stored in httpOnly cookie)
- Automatic token rotation on refresh
- Persistent login across sessions via localStorage (Zustand persist)
- Logout (token revocation server-side)

#### Product Browsing
- Homepage with hero banner, category grid, featured products, and promotional section
- Full product catalogue with grid layout
- Full-text search across product name, description, and tags
- Filter by category, subcategory, price range, size, and color
- Sort by: Newest, Most Popular, Price (Low→High / High→Low), Top Rated
- Pagination (12 products per page)
- Product detail page with image gallery (multi-image with navigation dots and arrows)
- Color swatch selector with hex-based visual preview
- Size selector with live stock validation
- Quantity selector bounded by available stock
- Discount percentage badge (calculated from comparePrice vs price)
- Star rating display with review count

#### Cart System
- Add to cart with size + color + quantity selection
- Persistent cart stored in MongoDB (survives page refresh and device changes)
- Quantity update (+/–) directly in cart page
- Remove individual items
- Real-time subtotal, shipping calculation (free above PKR 3,000), and total
- Visual feedback when cart is empty

#### Checkout
- 3-step checkout flow: Shipping → Payment → Review
- Shipping form with full Pakistani address fields
- 4 payment methods: Cash on Delivery, Easypaisa, JazzCash, Credit/Debit Card (Stripe)
- Stock validation before order is placed
- Order creation with automatic inventory deduction
- Cart cleared automatically after successful order

#### Orders
- Order history page with order number, date, status badge, and item summary
- Individual order detail page with shipping address, items, pricing, and payment info
- Visual order progress tracker (Pending → Confirmed → Shipped → Delivered)
- Cancel pending orders directly from the order detail page

#### Wishlist
- Toggle any product into/out of wishlist with a heart button
- Wishlist persisted in user's MongoDB document
- Dedicated wishlist page showing all saved products as product cards

#### Profile & Addresses
- Edit display name and phone number
- Manage multiple saved addresses (Home, Work, etc.)
- Set a default address
- Edit or delete individual addresses

#### Reviews & Ratings
- Leave a star rating (1–5) + title + body on any product
- "Verified Purchase" badge if the user has delivered orders containing that product
- One review per user per product (enforced at database level with unique index)
- Review submission triggers automatic recalculation of product's average rating and count

#### UI/UX
- Toggleable dark/light mode (respects system preference by default)
- Smooth hover animations and transitions throughout
- Skeleton loaders on product grids
- Toast notifications for all actions (add to cart, wishlist, order placed, errors)
- Mobile-first responsive design
- Sticky navbar with scroll-aware shadow
- Mega dropdown navigation for categories on desktop
- Mobile slide-in menu

---

### 2.2 Admin Features

#### Dashboard
- Total revenue (all-time + current month)
- Total orders (all-time + current month)
- Total registered users
- Active product count
- Recent 5 orders table with status badges
- Top 5 best-selling products
- Orders breakdown by status

#### Product Management
- View all products in a table with image, name, category, price, stock, and rating
- Search products by name
- Deactivate (soft-delete) products — they remain in the database but are hidden from the storefront
- Create new products with drag-and-drop image upload directly to Cloudinary
- Edit existing products with the same image uploader
- Variants management: size, color, hex color picker, stock per combination

#### Image Upload (Cloudinary)
- Drag-and-drop or click-to-browse file selector
- Multiple images uploaded simultaneously
- Real-time preview grid with a "Main" badge on the first image
- Remove any image — images uploaded in the current session are also deleted from Cloudinary
- Files validated before upload: images only, max 10 MB each
- Cloudinary automatically applies quality and format optimization

#### Order Management
- View all orders with filtering by status
- Open individual orders and update: order status, payment status, tracking number
- Full order details: customer info, items, shipping address, pricing breakdown

#### User Management
- Browse all registered customers
- Search by name or email
- View: phone, saved addresses count, wishlist count, join date, active status

---

## 3. Architecture & Folder Structure

### 3.1 High-Level Architecture

```
Browser
  ↕ HTTPS
Next.js Server (App Router)
  ├── Server Components  → directly query MongoDB (home page, product listing)
  ├── Client Components  → call API routes via fetch (cart, auth, checkout)
  └── API Routes         → REST endpoints under /api/*
          ↕                       ↕
      MongoDB              Cloudinary CDN
   (data + URLs)         (actual image files)
```

### 3.2 Authentication Flow

```
User logs in
    → POST /api/auth/login
    → Server verifies credentials, issues:
        • Access Token (JWT, 15min)  → returned in response body
        • Refresh Token (JWT, 7days) → set as httpOnly cookie
    → Zustand authStore stores { user, accessToken } in localStorage

On API call:
    → authFetch() attaches "Authorization: Bearer <accessToken>"
    → If 401 received:
        → POST /api/auth/refresh (sends cookie automatically)
        → New access token received → retry original request

On logout:
    → POST /api/auth/logout → server deletes refresh token from user's DB record
    → Zustand clears user + accessToken from localStorage
```

### 3.3 Image Upload Flow

```
Admin selects file(s) in ImageUploader
    → POST /api/upload (multipart/form-data, admin token)
    → Server reads file buffer
    → Streams buffer to Cloudinary via upload_stream()
    → Cloudinary returns secure_url + public_id
    → URL stored in product's images[] array in MongoDB
    → Next.js <Image> component loads from res.cloudinary.com

On image remove (session-uploaded only):
    → DELETE /api/upload?publicId=qasaf/products/...
    → Cloudinary destroys the asset
```

### 3.4 Complete Folder Structure

```
qasaf-clothing-brand/
│
├── app/                          # Next.js App Router root
│   ├── layout.js                 # Root HTML shell, fonts, Providers wrapper
│   ├── page.js                   # Home page (Server Component)
│   ├── globals.css               # Global CSS, Tailwind imports, dark mode vars
│   │
│   ├── login/
│   │   └── page.js               # Login page
│   ├── register/
│   │   └── page.js               # Registration page
│   ├── products/
│   │   ├── page.js               # Product listing with filters
│   │   └── [slug]/
│   │       └── page.js           # Product detail page
│   ├── cart/
│   │   └── page.js               # Shopping cart
│   ├── checkout/
│   │   └── page.js               # 3-step checkout
│   ├── orders/
│   │   ├── page.js               # Order history list
│   │   └── [id]/
│   │       └── page.js           # Single order detail
│   ├── wishlist/
│   │   └── page.js               # Wishlist page
│   ├── profile/
│   │   └── page.js               # Profile + address management
│   │
│   ├── admin/
│   │   ├── layout.js             # Admin sidebar layout (role-guarded)
│   │   ├── page.js               # Analytics dashboard
│   │   ├── products/
│   │   │   ├── page.js           # Product table
│   │   │   ├── new/
│   │   │   │   └── page.js       # Create product form (with ImageUploader)
│   │   │   └── [id]/
│   │   │       └── page.js       # Edit product form (with ImageUploader)
│   │   ├── orders/
│   │   │   ├── page.js           # All orders table
│   │   │   └── [id]/
│   │   │       └── page.js       # Order detail + update form
│   │   └── users/
│   │       └── page.js           # Customer table
│   │
│   └── api/                      # Backend REST API
│       ├── auth/
│       │   ├── register/route.js
│       │   ├── login/route.js
│       │   ├── logout/route.js
│       │   └── refresh/route.js
│       ├── products/
│       │   ├── route.js          # GET (list) / POST (create)
│       │   └── [id]/route.js     # GET / PUT / DELETE by id or slug
│       ├── upload/
│       │   └── route.js          # POST (upload to Cloudinary) / DELETE (destroy)
│       ├── cart/route.js         # GET / POST / PUT / DELETE
│       ├── orders/
│       │   ├── route.js          # GET (list) / POST (create)
│       │   └── [id]/route.js     # GET / PUT by id
│       ├── wishlist/route.js     # GET / POST (toggle)
│       ├── reviews/route.js      # POST (create) / DELETE
│       ├── users/
│       │   ├── profile/route.js  # GET / PUT
│       │   └── addresses/
│       │       ├── route.js      # GET / POST
│       │       └── [id]/route.js # PUT / DELETE
│       ├── admin/
│       │   ├── analytics/route.js
│       │   └── users/route.js
│       └── seed/route.js         # POST (dev only)
│
├── components/                   # Reusable React components
│   ├── Providers.js              # ThemeProvider + Toaster + data initializer
│   ├── layout/
│   │   ├── Navbar.js             # Top navigation bar
│   │   └── Footer.js             # Site footer
│   ├── product/
│   │   ├── ProductCard.js        # Product grid card
│   │   └── ProductFilters.js     # Filter sidebar
│   ├── admin/
│   │   └── ImageUploader.js      # Drag-and-drop Cloudinary upload component
│   └── ui/
│       ├── Button.js             # Reusable button (variants: primary/secondary/ghost/danger)
│       ├── Input.js              # Form input with label + error
│       ├── Badge.js              # Status/category badge
│       ├── Skeleton.js           # Loading skeleton + ProductGridSkeleton
│       └── Modal.js              # Overlay modal dialog
│
├── lib/                          # Server-side utilities
│   ├── db.js                     # MongoDB connection with global cache
│   ├── auth.js                   # JWT sign/verify, cookie helpers
│   ├── cloudinary.js             # Cloudinary v2 SDK singleton
│   └── utils.js                  # Response helpers, slugify, formatPrice
│
├── models/                       # Mongoose schemas
│   ├── User.js                   # User + address subdocuments
│   ├── Product.js                # Product + variant subdocuments
│   ├── Order.js                  # Order + order items + shipping address
│   ├── Cart.js                   # Cart + cart items
│   └── Review.js                 # Product review
│
├── store/                        # Zustand client-side state
│   ├── authStore.js              # user, accessToken, login, logout, authFetch
│   ├── cartStore.js              # cart items, addItem, updateItem, removeItem
│   └── wishlistStore.js          # wishlist items, toggle, fetch
│
├── scripts/
│   └── seed.mjs                  # Standalone Node.js seed script
│
├── public/                       # Static assets
│
├── .env                          # Environment variables (including Cloudinary credentials)
├── next.config.mjs               # Next.js config (allows Unsplash + Cloudinary images)
├── tailwind.config.js            # Tailwind config
├── postcss.config.mjs            # PostCSS config
├── jsconfig.json                 # Path aliases (@/*)
├── eslint.config.mjs             # ESLint config
└── package.json                  # Dependencies + scripts
```

---

## 4. API Documentation

All API routes return JSON in the format:

**Success:**
```json
{ "success": true, ...data }
```

**Error:**
```json
{ "success": false, "message": "Error description" }
```

Authentication is done via `Authorization: Bearer <accessToken>` header.

---

### 4.1 Auth Endpoints

#### POST /api/auth/register
Register a new user.

**Request Body:**
```json
{
  "name": "Ahmed Khan",
  "email": "ahmed@example.com",
  "password": "password123"
}
```

**Response (201):**
```json
{
  "success": true,
  "user": { "_id": "...", "name": "Ahmed Khan", "email": "...", "role": "user" },
  "accessToken": "eyJ..."
}
```
Also sets `refreshToken` httpOnly cookie.

**Errors:** `400` missing fields | `409` email already registered

---

#### POST /api/auth/login
Login with credentials.

**Request Body:**
```json
{ "email": "ahmed@example.com", "password": "password123" }
```

**Response (200):**
```json
{
  "success": true,
  "user": { "_id": "...", "name": "Ahmed Khan", "role": "user" },
  "accessToken": "eyJ..."
}
```

**Errors:** `400` missing fields | `401` invalid credentials

---

#### POST /api/auth/logout
Revoke the current refresh token.

**Headers:** `Authorization: Bearer <accessToken>`

**Response (200):**
```json
{ "success": true, "message": "Logged out successfully" }
```
Clears `refreshToken` cookie.

---

#### POST /api/auth/refresh
Exchange refresh token cookie for a new access token.

**Response (200):**
```json
{ "success": true, "accessToken": "eyJ..." }
```

**Errors:** `401` no/invalid/revoked refresh token

---

### 4.2 Product Endpoints

#### GET /api/products
List products with optional filtering.

**Query Parameters:**

| Param | Type | Description |
|---|---|---|
| `page` | number | Page number (default: 1) |
| `limit` | number | Results per page (default: 12) |
| `search` | string | Full-text search |
| `category` | string | `shirts`, `t-shirts`, `polo-shirts`, `outerwear`, `trousers` |
| `subcategory` | string | e.g. `Dress Shirts`, `Hoodies` |
| `minPrice` | number | Minimum price (PKR) |
| `maxPrice` | number | Maximum price (PKR) |
| `size` | string | `S`, `M`, `L`, `XL` |
| `color` | string | Color name (partial match) |
| `sort` | string | `newest`, `popular`, `price-asc`, `price-desc`, `rating` |
| `featured` | boolean | `true` to show only featured products |

**Response (200):**
```json
{
  "success": true,
  "products": [...],
  "pagination": { "page": 1, "limit": 12, "total": 48, "pages": 4 }
}
```

---

#### POST /api/products
Create a new product. **Admin only.**

**Headers:** `Authorization: Bearer <adminToken>`

**Request Body:**
```json
{
  "name": "QASAF Linen Shirt",
  "slug": "qasaf-linen-shirt",
  "description": "...",
  "price": 3200,
  "comparePrice": 4000,
  "category": "shirts",
  "subcategory": "Linen Shirts",
  "images": ["https://res.cloudinary.com/your_cloud/image/upload/v1/qasaf/products/shirt.jpg"],
  "variants": [
    { "size": "M", "color": "White", "colorHex": "#FFFFFF", "stock": 20 }
  ],
  "tags": ["linen", "summer"],
  "isFeatured": true
}
```

**Response (201):** `{ "success": true, "product": {...} }`

---

#### GET /api/products/[id]
Get a single product. `id` can be either a MongoDB ObjectId or a URL slug.

**Response (200):**
```json
{
  "success": true,
  "product": { ... },
  "reviews": [
    { "rating": 5, "title": "...", "body": "...", "user": { "name": "..." }, "verified": true }
  ]
}
```

---

#### PUT /api/products/[id]
Update a product. **Admin only.**

**Request Body:** Any product fields to update.

---

#### DELETE /api/products/[id]
Soft-delete (deactivate) a product. **Admin only.** Product stays in DB but `isActive` is set to `false`.

---

### 4.3 Upload Endpoints

These endpoints power the admin image uploader. Both are **admin only**.

#### POST /api/upload
Upload a single image file to Cloudinary.

**Headers:** `Authorization: Bearer <adminToken>`

**Request Body:** `multipart/form-data` with a single field named `file`.

```
Content-Type: multipart/form-data
file: <image file>
```

**Validation:**
- `file` field must be present
- MIME type must start with `image/`
- File size must not exceed 10 MB

**Response (201):**
```json
{
  "success": true,
  "url": "https://res.cloudinary.com/your_cloud/image/upload/v1234/qasaf/products/filename.jpg",
  "publicId": "qasaf/products/filename"
}
```

- `url` — the `secure_url` returned by Cloudinary. Store this in the product's `images[]` array.
- `publicId` — used to delete the image from Cloudinary if needed.

**Errors:** `400` no file / not an image / exceeds 10 MB | `403` not admin | `500` Cloudinary error

---

#### DELETE /api/upload?publicId=qasaf/products/filename
Delete an image from Cloudinary by its `publicId`.

**Headers:** `Authorization: Bearer <adminToken>`

**Query Params:**

| Param | Required | Description |
|---|---|---|
| `publicId` | Yes | The Cloudinary `public_id` of the asset to destroy |

**Response (200):**
```json
{ "success": true, "deleted": true }
```

**Errors:** `400` missing publicId | `403` not admin | `500` Cloudinary error

---

### 4.4 Cart Endpoints

All cart endpoints require authentication.

#### GET /api/cart
Fetch the current user's cart with populated product details.

**Response:**
```json
{
  "success": true,
  "cart": {
    "items": [
      {
        "_id": "...",
        "product": { "_id": "...", "name": "...", "images": [...], "price": 2800 },
        "size": "M",
        "color": "Black",
        "quantity": 2,
        "price": 2800
      }
    ]
  }
}
```

---

#### POST /api/cart
Add an item to cart. Validates variant exists and stock is sufficient.

**Request Body:**
```json
{ "productId": "...", "quantity": 1, "size": "M", "color": "Black" }
```

---

#### PUT /api/cart
Update quantity of a cart item. Set quantity to 0 to remove.

**Request Body:**
```json
{ "itemId": "...", "quantity": 3 }
```

---

#### DELETE /api/cart
Remove an item or clear the entire cart.

**Query Params:** `?itemId=<id>` to remove one item. No param = clear all.

---

### 4.5 Order Endpoints

#### GET /api/orders
Get orders. Regular users see only their own orders; admins see all.

**Query Params:** `page` (default 1)

---

#### POST /api/orders
Place a new order. Validates stock, creates order, deducts inventory, clears cart.

**Request Body:**
```json
{
  "shippingAddress": {
    "fullName": "Ahmed Khan",
    "phone": "03001234567",
    "street": "House 5, Street 2, DHA",
    "city": "Lahore",
    "state": "Punjab",
    "postalCode": "54000"
  },
  "paymentMethod": "cod",
  "notes": "Please ring doorbell"
}
```

**Response (201):** `{ "success": true, "order": { "orderNumber": "QSF-000001", ... } }`

---

#### GET /api/orders/[id]
Get a single order. Users can only access their own orders.

---

#### PUT /api/orders/[id]
Update order. Admins can update status, payment status, and tracking number. Users can only cancel pending orders.

**Admin Request Body:**
```json
{
  "orderStatus": "shipped",
  "paymentStatus": "paid",
  "trackingNumber": "TCS123456789"
}
```

**User Request Body:**
```json
{ "orderStatus": "cancelled", "cancelReason": "Changed my mind" }
```

---

### 4.6 Wishlist Endpoints

#### GET /api/wishlist
Get all wishlisted products for the current user (populated with product details).

#### POST /api/wishlist
Toggle a product in/out of wishlist.

**Request Body:** `{ "productId": "..." }`

**Response:** `{ "success": true, "wishlisted": true, "message": "Added to wishlist" }`

---

### 4.7 Review Endpoints

#### POST /api/reviews
Submit a product review.

**Request Body:**
```json
{
  "productId": "...",
  "rating": 5,
  "title": "Excellent quality!",
  "body": "Fabric is amazing, fits true to size."
}
```

Automatically sets `verified: true` if user has a delivered order containing the product.
Recalculates the product's `ratings.average` and `ratings.count` after submission.

**Errors:** `409` if user already reviewed this product.

#### DELETE /api/reviews?id=<reviewId>
Delete a review. Users can only delete their own; admins can delete any.
Recalculates rating averages after deletion.

---

### 4.8 User Profile Endpoints

#### GET /api/users/profile
Get current user's profile.

#### PUT /api/users/profile
Update name, phone, or avatar URL.

#### GET /api/users/addresses
Get all saved addresses.

#### POST /api/users/addresses
Add a new address.

#### PUT /api/users/addresses/[id]
Update an address. Setting `isDefault: true` clears the default flag from all others.

#### DELETE /api/users/addresses/[id]
Delete a saved address.

---

### 4.9 Admin Endpoints

#### GET /api/admin/analytics
Returns dashboard data. **Admin only.**

**Response:**
```json
{
  "stats": {
    "totalOrders": 150,
    "monthOrders": 23,
    "lastMonthOrders": 18,
    "totalUsers": 87,
    "totalProducts": 12,
    "totalRevenue": 450000,
    "monthRevenue": 69000
  },
  "topProducts": [...],
  "recentOrders": [...],
  "ordersByStatus": [
    { "_id": "pending", "count": 10 },
    { "_id": "delivered", "count": 120 }
  ]
}
```

#### GET /api/admin/users?page=1&search=ahmed
List all customers. **Admin only.**

---

### 4.10 Seed Endpoint

#### POST /api/seed
Seed the database with dummy data. **Blocked in production.**

---

## 5. Database Schema

### 5.1 User Collection

```
users
├── _id              ObjectId
├── name             String (required)
├── email            String (required, unique, lowercase)
├── password         String (bcrypt hashed, 12 rounds)
├── phone            String (default: "")
├── avatar           String (URL, default: "")
├── role             String (enum: "user" | "admin", default: "user")
├── addresses[]
│   ├── _id          ObjectId (auto)
│   ├── label        String (e.g. "Home", "Work")
│   ├── fullName     String
│   ├── phone        String
│   ├── street       String
│   ├── city         String
│   ├── state        String
│   ├── postalCode   String
│   └── isDefault    Boolean
├── wishlist[]       [ObjectId → products]
├── refreshTokens[]  [String] (up to 5 kept)
├── isActive         Boolean (default: true)
├── createdAt        Date
└── updatedAt        Date
```

**Indexes:** `email` (unique)

---

### 5.2 Product Collection

```
products
├── _id              ObjectId
├── name             String (required)
├── slug             String (required, unique, lowercase)
├── description      String (required)
├── price            Number (required, min: 0)
├── comparePrice     Number (for showing strike-through price)
├── category         String (enum: shirts | t-shirts | polo-shirts | outerwear | trousers)
├── subcategory      String
├── images[]         [String] (Cloudinary secure_url values)
├── variants[]
│   ├── _id          ObjectId (auto)
│   ├── size         String (enum: XS | S | M | L | XL | XXL)
│   ├── color        String (e.g. "Black")
│   ├── colorHex     String (e.g. "#000000")
│   └── stock        Number (min: 0)
├── tags[]           [String]
├── isFeatured       Boolean (default: false)
├── isActive         Boolean (default: true)
├── ratings
│   ├── average      Number (0–5, auto-calculated)
│   └── count        Number (auto-calculated)
├── totalSold        Number (auto-incremented on order)
├── createdAt        Date
└── updatedAt        Date
```

**Indexes:**
- `{ name: "text", description: "text", tags: "text" }` — full-text search
- `{ category: 1, subcategory: 1 }`
- `{ price: 1 }`
- `{ "ratings.average": -1 }`
- `{ totalSold: -1 }`
- `{ slug: 1 }` (unique)

---

### 5.3 Cart Collection

```
carts
├── _id              ObjectId
├── user             ObjectId → users (unique — one cart per user)
├── items[]
│   ├── _id          ObjectId (auto)
│   ├── product      ObjectId → products
│   ├── quantity     Number (min: 1)
│   ├── size         String
│   ├── color        String
│   └── price        Number (price at time of adding)
├── createdAt        Date
└── updatedAt        Date
```

**Indexes:** `user` (unique)

---

### 5.4 Order Collection

```
orders
├── _id                    ObjectId
├── orderNumber            String (unique, auto-generated: "QSF-000001")
├── user                   ObjectId → users
├── items[]
│   ├── product            ObjectId → products
│   ├── name               String (snapshot at order time)
│   ├── image              String (snapshot at order time)
│   ├── size               String
│   ├── color              String
│   ├── quantity           Number
│   └── price              Number (snapshot at order time)
├── shippingAddress
│   ├── fullName           String
│   ├── phone              String
│   ├── street             String
│   ├── city               String
│   ├── state              String
│   └── postalCode         String
├── paymentMethod          String (enum: cod | easypaisa | jazzcash | card)
├── paymentStatus          String (enum: pending | paid | failed | refunded)
├── orderStatus            String (enum: pending | confirmed | shipped | delivered | cancelled)
├── subtotal               Number
├── shippingCost           Number (0 if subtotal ≥ 3000, else 200)
├── total                  Number
├── stripePaymentIntentId  String
├── trackingNumber         String
├── notes                  String
├── deliveredAt            Date
├── cancelledAt            Date
├── cancelReason           String
├── createdAt              Date
└── updatedAt              Date
```

**Note:** Order items snapshot the product name, image, and price at the time of ordering. This ensures order history remains accurate even if the product is later updated or deleted.

---

### 5.5 Review Collection

```
reviews
├── _id          ObjectId
├── product      ObjectId → products
├── user         ObjectId → users
├── rating       Number (1–5, required)
├── title        String (max 100 chars)
├── body         String (max 1000 chars)
├── verified     Boolean (true if user has delivered order with this product)
├── createdAt    Date
└── updatedAt    Date
```

**Indexes:** `{ product: 1, user: 1 }` — unique (prevents duplicate reviews)

---

## 6. Testing Documentation

> The project currently does not have automated test files. Below is the recommended testing strategy and manual test cases.

### 6.1 Recommended Test Stack

| Layer | Tool |
|---|---|
| Unit tests (utils, helpers) | Jest |
| API route tests | Jest + node-fetch or Supertest |
| Component tests | React Testing Library |
| End-to-end tests | Playwright or Cypress |

### 6.2 Manual Test Cases

#### Authentication
| Test | Steps | Expected |
|---|---|---|
| Register new user | POST /api/auth/register with valid data | 201, user object + accessToken returned, cookie set |
| Register duplicate email | POST /api/auth/register with existing email | 409 conflict |
| Login with correct credentials | POST /api/auth/login | 200, user + accessToken |
| Login with wrong password | POST /api/auth/login with bad password | 401 |
| Refresh token | POST /api/auth/refresh with valid cookie | 200, new accessToken |
| Logout | POST /api/auth/logout | 200, cookie cleared |

#### Products
| Test | Steps | Expected |
|---|---|---|
| List all products | GET /api/products | 200, products array with pagination |
| Filter by category | GET /api/products?category=shirts | Only shirt products returned |
| Full-text search | GET /api/products?search=linen | Products matching "linen" |
| Get by slug | GET /api/products/qasaf-linen-summer-shirt | Product + reviews |
| Create product (admin) | POST /api/products with admin token | 201, new product |
| Create product (user) | POST /api/products with user token | 403 |

#### Image Upload
| Test | Steps | Expected |
|---|---|---|
| Upload valid image (admin) | POST /api/upload with image file + admin token | 201, Cloudinary URL returned |
| Upload non-image file | POST /api/upload with .pdf file | 400 error |
| Upload oversized file | POST /api/upload with >10 MB image | 400 error |
| Upload without auth | POST /api/upload with no token | 403 error |
| Upload as regular user | POST /api/upload with user token | 403 error |
| Delete image (admin) | DELETE /api/upload?publicId=qasaf/products/... | 200, deleted: true |
| Delete without publicId | DELETE /api/upload with no param | 400 error |

#### Cart
| Test | Steps | Expected |
|---|---|---|
| Add to cart | POST /api/cart with valid variant | Cart updated |
| Add out-of-stock item | POST /api/cart with 0-stock variant | 400 error |
| Update quantity | PUT /api/cart with valid itemId | Item quantity updated |
| Remove item | DELETE /api/cart?itemId=... | Item removed |
| Clear cart | DELETE /api/cart (no param) | All items cleared |

#### Orders
| Test | Steps | Expected |
|---|---|---|
| Place order (COD) | POST /api/orders with valid cart + address | 201, orderNumber QSF-XXXXXX |
| Place order (empty cart) | POST /api/orders with empty cart | 400 error |
| Cancel pending order | PUT /api/orders/[id] with cancelled status (user) | 200, cancelled |
| Cancel non-pending order | PUT /api/orders/[id] confirmed order (user) | 400 error |
| Admin update status | PUT /api/orders/[id] with admin token | 200, updated |

#### Reviews
| Test | Steps | Expected |
|---|---|---|
| Submit review | POST /api/reviews with valid data | 201, review + rating recalculated |
| Submit duplicate review | POST /api/reviews again | 409 conflict |
| Delete own review | DELETE /api/reviews?id=... | Review deleted, rating recalculated |

### 6.3 How to Run Tests (When Added)

```bash
# Unit + API tests
npm run test

# E2E tests
npx playwright test

# Coverage report
npm run test -- --coverage
```

---

## 7. User Manual

### 7.1 For Customers

#### Getting Started

1. Open the app at `http://localhost:3000`
2. Click **Sign In** in the top-right navbar
3. If you don't have an account, click **Create one** to register
4. Fill in your name, email, and password (minimum 6 characters), then click **Create Account**
5. You are now logged in and redirected to the homepage

#### Browsing Products

- From the **homepage**, you can click on a category card (Shirts, T-Shirts, Outerwear, Trousers) to browse that category
- Or click **Shop Now** to see all products
- Use the **Navbar** dropdowns to navigate to specific subcategories (e.g. Shirts → Linen Shirts)
- Use the **search bar** (magnifying glass icon in navbar) to search for specific items

#### Filtering Products

On the Products page, the left sidebar contains:
- **Sort By** — choose sorting order
- **Category** — click to filter by clothing type
- **Size** — click a size button (S, M, L, XL) to filter by available sizes
- **Price Range** — enter min/max PKR values and they apply automatically
- Click **Clear** (top of filters) to reset all filters

On **mobile**, tap the **Filters** button (top-right of product grid) to open a slide-in filter drawer.

#### Viewing a Product

- Click any product card to open the product detail page
- Browse images using the left/right arrows or thumbnail strip
- Select your **Size** (required)
- Select your **Color** (required — shown as colored circles)
- Adjust **Quantity** using the +/– buttons
- The available stock for your selected variant is shown next to the quantity selector
- Click **Add to Cart** to add to your cart
- Click the **heart icon** to save to your wishlist

#### Managing Your Cart

1. Click the **shopping bag icon** in the navbar to go to the cart
2. Increase or decrease quantities with +/– buttons
3. Remove items with the trash icon
4. The order summary on the right shows subtotal, shipping (free above PKR 3,000), and total
5. Click **Checkout** to proceed

#### Placing an Order

**Step 1 — Shipping Details:**
- Fill in your full name, phone, street address, city, province, and postal code
- Click **Continue to Payment**

**Step 2 — Payment Method:**
- Choose one of: Cash on Delivery, Easypaisa, JazzCash, Credit/Debit Card
- Click **Review Order**

**Step 3 — Review:**
- Confirm your address, payment method, and items
- Click **Place Order**
- You will be redirected to your order confirmation page

#### Tracking Orders

1. Click your name in the navbar → **My Orders**
2. Click any order to see its detail page
3. The **progress bar** shows current status: Pending → Confirmed → Shipped → Delivered
4. To cancel a pending order, click **Cancel Order** on the order detail page

#### Managing Your Wishlist

- Click the **heart icon** on any product card or product detail page to add/remove
- Click the heart icon in the navbar to view your full wishlist
- Product cards in the wishlist work the same as on the product listing page (quick-add, remove from wishlist)

#### Managing Your Profile

1. Click your name in the navbar → **My Profile**
2. Edit your **display name** and **phone number**, then click **Save Changes**
3. In the **Saved Addresses** section, click **Add Address** to save a delivery address
4. You can mark an address as **Default** so it auto-fills at checkout
5. Edit or delete addresses using the pencil and trash icons

#### Leaving a Review

1. Navigate to the product detail page of a product you wish to review
2. Scroll down to **Customer Reviews**
3. In the **Write a Review** panel, select a star rating, enter a title and your review text
4. Click **Submit Review**
5. A "Verified" badge appears if you have a delivered order containing that product

#### Dark / Light Mode

- Click the **moon/sun icon** in the navbar to toggle between dark and light mode
- Your preference is saved automatically across sessions

---

### 7.2 For Admins

#### Accessing the Admin Panel

1. Login with an admin account (email: `admin@qasaf.com`, password: `Admin@123456`)
2. Click your name in the navbar → **Admin Dashboard**
3. Or navigate directly to `/admin`

#### Dashboard Overview

The dashboard shows:
- **Revenue** — total and current month
- **Orders** — total and current month count
- **Users** — total registered customers
- **Products** — active product count
- **Recent Orders** table — last 5 orders with status
- **Top Products** — top 5 by units sold
- **Orders by Status** — breakdown of all statuses

#### Managing Products

Navigate to **Admin → Products**:

- The table shows all products with stock levels (color-coded: red = 0, amber = low, green = healthy)
- Use the **search bar** to find products by name
- Click the **edit icon** (pencil) to open the product edit page
- Click the **trash icon** to deactivate a product (removes from storefront, stays in DB)
- Click **Add Product** to create a new product

**Creating a Product:**
1. Go to **Admin → Products → Add Product**
2. Fill in: Name, Description, Price, Compare Price (optional), Category, Subcategory
3. The **Slug** auto-fills from the name — you can edit it
4. Add tags (comma-separated)
5. Check **Featured product** to show on homepage
6. In the **Images** section, upload product photos:
   - **Drag and drop** one or multiple image files onto the upload zone
   - Or click the zone to open a file browser
   - Files upload to Cloudinary immediately — a spinner shows while uploading
   - Uploaded images appear as a thumbnail grid. The first image is marked **Main** (shown first on product pages)
   - Hover a thumbnail and click **×** to remove it
   - Supported formats: PNG, JPG, WebP — max 10 MB each
7. In **Variants**, add rows for each size+color combination with stock quantity
8. Use the color picker to set the hex value for color swatches
9. Click **Create Product**

**Editing a Product:**
1. Click the edit (pencil) icon on any product in the list
2. All fields are pre-filled with existing data
3. Existing images appear in the preview grid — you can remove them or add more via drag-and-drop
4. Make your changes and click **Save Changes**

#### Managing Orders

Navigate to **Admin → Orders**:

- Filter by status using the dropdown (All Statuses, Pending, Confirmed, etc.)
- Click the arrow icon on any order to open its detail page
- On the detail page, update: **Order Status**, **Payment Status**, **Tracking Number**
- Click **Update Order** to save changes

**Order Status Flow:**
`pending` → `confirmed` → `shipped` → `delivered`

Setting status to `delivered` automatically records the delivery timestamp.

#### Managing Users

Navigate to **Admin → Users**:
- Browse all registered customers
- Search by name or email
- View their address count, wishlist count, and account status

---

## 8. File-by-File Reference

### Root Config Files

---

#### `package.json`
Project manifest. Defines:
- `name`: `qasaf-clothing-brand`
- Scripts: `dev` (start dev server), `build` (production build), `start` (run built app), `lint`, `seed` (run seed script)
- Dependencies: mongoose, jsonwebtoken, bcryptjs, zustand, react-hot-toast, next-themes, stripe, lucide-react, cookie, **cloudinary**
- Dev dependencies: tailwindcss, @tailwindcss/postcss, eslint

---

#### `next.config.mjs`
Next.js configuration file. Configures `images.remotePatterns` to allow loading images from two hostnames:
- `images.unsplash.com` — for the seeded dummy products (still works during development)
- `res.cloudinary.com` — for all real product photos uploaded via the admin panel

When Unsplash images are fully replaced with Cloudinary images, the Unsplash entry can be removed.

---

#### `jsconfig.json`
Configures the `@/*` path alias so all imports can use `@/components/...`, `@/lib/...` etc. instead of relative paths like `../../components/...`.

---

#### `eslint.config.mjs`
ESLint configuration extending `next/core-web-vitals`. Enforces Next.js best practices and React rules.

---

#### `postcss.config.mjs`
PostCSS configuration required for Tailwind CSS v4. Enables the `@tailwindcss/postcss` plugin.

---

#### `.env`
Environment variables loaded automatically by Next.js. Contains:
- `MONGODB_URI` — MongoDB connection string
- `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` — JWT signing secrets
- `JWT_ACCESS_EXPIRES` / `JWT_REFRESH_EXPIRES` — token lifetimes
- `NEXT_PUBLIC_APP_URL` — public base URL (used client-side, hence `NEXT_PUBLIC_`)
- `APP_SECRET` — general app secret
- `STRIPE_SECRET_KEY` / `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — Stripe keys
- `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` — Cloudinary credentials (server-side only, never exposed to the browser)
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — default admin credentials for seeding

---

### `app/` — Pages & API

---

#### `app/layout.js`
The root HTML layout wrapping every page. Responsibilities:
- Loads the Geist font via `next/font/google`
- Sets `<html lang="en">` with `suppressHydrationWarning` (required for next-themes dark mode)
- Imports `globals.css`
- Wraps all content in `<Providers>` (theme + toaster + data initializer)
- Renders `<Navbar>`, `<main>`, and `<Footer>`
- Defines SEO metadata exported as `metadata` object

---

#### `app/globals.css`
Global stylesheet. Contains:
- `@import "tailwindcss"` — Tailwind CSS v4 import
- `@custom-variant dark` — enables the `.dark` class selector for dark mode
- CSS variables for `--background` and `--foreground` in both light and dark modes
- Custom scrollbar styling
- Base body styles

---

#### `app/page.js`
The homepage. A **Server Component** — it fetches featured products directly from MongoDB at render time (no API call). Sections rendered:
1. **Hero** — full-height banner with headline and CTAs
2. **Features Bar** — Free Shipping, Easy Returns, Secure Payment, 24/7 Support
3. **Categories** — 4-column grid linking to each category
4. **Featured Collection** — product grid from DB
5. **Promo Banner** — free shipping offer strip

If no products are in the DB, shows a message to run the seed script.

---

#### `app/login/page.js`
Client Component. Login form with:
- Email + password fields with validation
- Error display per field
- Calls `POST /api/auth/login`
- On success: calls `setAuth(user, accessToken)` on `authStore`, shows toast, redirects to homepage
- Shows demo credentials below the form for development

---

#### `app/register/page.js`
Client Component. Registration form with:
- Name, email, password, confirm password fields
- Client-side validation (min 6 chars password, passwords must match)
- Calls `POST /api/auth/register`
- On success: calls `setAuth()`, toast, redirects to homepage

---

#### `app/products/page.js`
Client Component (inside a `Suspense` boundary). Product listing page:
- Reads all filter/sort/search params from `useSearchParams()`
- Calls `GET /api/products` with those params on every param change
- Shows `ProductGridSkeleton` while loading
- Renders `ProductCard` grid with pagination buttons
- Mobile filter drawer (slide-in) + desktop filter sidebar
- Shows product count and page title based on active filters

---

#### `app/products/[slug]/page.js`
Client Component. Product detail page:
- Fetches product + reviews from `GET /api/products/[slug]` on mount
- Multi-image gallery with arrow navigation and thumbnail strip
- Size selector (unique sizes from all variants)
- Color selector (filtered by selected size, shown as hex-colored circles with checkmark)
- Quantity selector bounded by selected variant's stock
- `Add to Cart` → calls `cartStore.addItem()`
- Heart button → calls `wishlistStore.toggleWishlist()`
- Review section: star-based rating form + scrollable review list
- Shows `Skeleton` while loading, 404 message if product not found

---

#### `app/cart/page.js`
Client Component. Shopping cart page:
- Redirects to `/login` if not authenticated
- Fetches cart via `cartStore.fetchCart()` on mount
- Renders each cart item with product image, name, size/color, quantity controls, price
- Quantity + and – call `cartStore.updateItem()`
- Trash icon calls `cartStore.removeItem()`
- Right panel: order summary with subtotal, shipping, total
- "Checkout" button links to `/checkout`
- Shows empty state with Shop Now CTA if no items

---

#### `app/checkout/page.js`
Client Component. 3-step checkout wizard:
- **Step 1 (Shipping):** Address form with Pakistani address fields, client-side validation
- **Step 2 (Payment):** Radio-style payment method cards (COD, Easypaisa, JazzCash, Card)
- **Step 3 (Review):** Summary of address, payment method, and order items
- "Place Order" calls `POST /api/orders` via `authFetch`
- On success: clears cart, shows toast, redirects to order detail page
- Redirects to `/login` if not authenticated
- Redirects to `/products` if cart is empty

---

#### `app/orders/page.js`
Client Component. Order history list:
- Redirects to `/login` if not authenticated
- Calls `GET /api/orders` on mount
- Renders each order as a clickable card showing order number, date, status badge, item names, and total
- Clicking an order navigates to `/orders/[id]`
- Empty state with "Start Shopping" CTA

---

#### `app/orders/[id]/page.js`
Client Component. Single order detail page:
- Fetches order via `GET /api/orders/[id]`
- Progress bar showing current order status
- Item list with product images, names, sizes, colors, quantities, prices
- Shipping address panel
- Order summary panel (subtotal, shipping, total, payment method, payment status)
- **Cancel Order** button (only visible for `pending` orders, calls `PUT /api/orders/[id]`)

---

#### `app/wishlist/page.js`
Client Component. Wishlist page:
- Redirects to `/login` if not authenticated
- Calls `wishlistStore.fetchWishlist()` on mount
- Renders wishlisted products as a `ProductCard` grid
- Empty state with heart icon and "Start Shopping" CTA

---

#### `app/profile/page.js`
Client Component. Profile management page with two sections:
1. **Profile** — displays user avatar initial, name, email; allows editing name and phone
2. **Saved Addresses** — lists all addresses with edit/delete icons; "Add Address" opens a modal

Address Modal (using `Modal` component):
- Fields: label, full name, phone, street, city, province, postal code, default checkbox
- On save: calls `POST /api/users/addresses` (new) or `PUT /api/users/addresses/[id]` (edit)

---

#### `app/admin/layout.js`
Client Component. The admin panel shell:
- Redirects non-admins to `/login` or `/` via `useEffect`
- Desktop: persistent left sidebar with nav links (Dashboard, Products, Orders, Users, Logout)
- Mobile: horizontal scrollable tab bar at the top
- Active link highlighted with dark background
- Wraps all `/admin/*` pages

---

#### `app/admin/page.js`
Client Component. Analytics dashboard:
- Fetches `GET /api/admin/analytics` on mount
- 4 stat cards: Revenue, Orders, Users, Products
- Recent orders table with links to individual order pages
- Top products list ranked by `totalSold`
- Orders by status breakdown with badges

---

#### `app/admin/products/page.js`
Client Component. Product management table:
- Fetches products via `GET /api/products` with admin token
- Search input filters by name
- Table columns: image, name/slug, category badge, price, stock badge (color-coded), rating, actions
- Edit icon links to `/admin/products/[id]`
- Trash icon calls `DELETE /api/products/[id]` (deactivate)
- Pagination

---

#### `app/admin/products/new/page.js`
Client Component. New product creation form:
- Auto-generates slug from name using `slugify()`
- **Images section** uses `<ImageUploader>` — drag-and-drop upload directly to Cloudinary, no manual URL entry
- Dynamic variant rows (size selector, color text input, color hex picker, stock number)
- Submits to `POST /api/products` with admin token — the `images` array contains Cloudinary URLs at this point

---

#### `app/admin/products/[id]/page.js`
Client Component. Edit product form. Identical in structure to the create form but:
- Fetches the existing product on mount from `GET /api/products/[id]`
- Pre-populates all fields including the `images` array
- **Images section** uses `<ImageUploader>` — existing Cloudinary (or Unsplash) images appear as thumbnails; admin can remove or add more
- Includes an **Active** toggle checkbox (to reactivate a previously deactivated product)
- Submits to `PUT /api/products/[id]` with admin token

---

#### `app/admin/orders/page.js`
Client Component. All orders table:
- Fetches `GET /api/orders` with admin token (returns all orders)
- Status filter dropdown at top-right
- Table: order number/date, customer name/email, item count, total, payment method badge, status badge, link icon

---

#### `app/admin/orders/[id]/page.js`
Client Component. Admin order detail + update page:
- Fetches individual order
- Shows items, pricing breakdown, and shipping address (same as customer view)
- Right panel: form to update `orderStatus`, `paymentStatus`, `trackingNumber`
- Customer info panel (name, email, payment method)

---

#### `app/admin/users/page.js`
Client Component. Customer table:
- Calls `GET /api/admin/users` with admin token
- Search by name or email
- Table: avatar initial, name/email, phone, addresses count, wishlist count, join date, active badge
- Pagination

---

### `app/api/` — Backend Route Handlers

---

#### `app/api/auth/register/route.js`
`POST` — Creates a new user. Validates required fields and email uniqueness. Hashes password via the `User` model's pre-save hook. Issues access + refresh tokens. Stores refresh token in user record. Sets refresh token as httpOnly cookie.

---

#### `app/api/auth/login/route.js`
`POST` — Verifies email exists, user is active, and password matches. Issues tokens. Rotates refresh token list (keeps last 5). Sets cookie.

---

#### `app/api/auth/logout/route.js`
`POST` — Removes the current refresh token from the user's `refreshTokens` array. Clears the cookie.

---

#### `app/api/auth/refresh/route.js`
`POST` — Reads `refreshToken` from cookie. Verifies it against stored tokens. Issues a new access token and rotates the refresh token (old removed, new added). Updates cookie.

---

#### `app/api/products/route.js`
`GET` — Accepts all filter/search/sort/pagination params. Builds a MongoDB query dynamically. Uses `$text` index for search. Returns products + pagination metadata.

`POST` (admin only) — Validates admin role via `getAuthUser()`. Creates product. Auto-generates slug from name if not provided.

---

#### `app/api/products/[id]/route.js`
`GET` — Detects if `id` is a MongoDB ObjectId (24 hex chars) or a slug. Fetches product + last 20 reviews with user populated.

`PUT` (admin only) — Updates product fields.

`DELETE` (admin only) — Sets `isActive: false` (soft delete).

---

#### `app/api/upload/route.js`
The Cloudinary image upload handler.

`POST` (admin only) — Accepts `multipart/form-data` with a `file` field. Validates that the file is an image and under 10 MB. Converts the file to a Node.js `Buffer` using `file.arrayBuffer()`. Streams the buffer to Cloudinary via `upload_stream()` into the `qasaf/products/` folder, with `quality: auto` and `fetch_format: auto` transformations applied automatically. Returns the `secure_url` (stored in MongoDB) and `public_id` (used for deletion).

`DELETE` (admin only) — Accepts a `publicId` query parameter. Calls `cloudinary.uploader.destroy(publicId)` to permanently remove the asset from Cloudinary. Used by `ImageUploader` when removing a freshly uploaded image before saving the product.

---

#### `app/api/cart/route.js`
`GET` — Returns user's cart with `items.product` populated (name, images, price, slug).

`POST` — Adds item to cart. Validates variant exists and stock ≥ requested quantity. If the same product+size+color already exists in cart, increments quantity instead of adding duplicate.

`PUT` — Updates quantity of an existing cart item. If quantity ≤ 0, removes the item.

`DELETE` — Removes a specific item (by `itemId` query param) or clears all items.

---

#### `app/api/orders/route.js`
`GET` — Returns paginated orders. Admins get all; users get only their own.

`POST` — The most complex route. Validates cart is non-empty. Validates stock for every item. Snapshots product name, image, and price into the order (so future product changes don't affect order history). Calculates shipping cost. Creates the order. Decrements each variant's stock and increments `totalSold`. Clears the user's cart.

---

#### `app/api/orders/[id]/route.js`
`GET` — Returns order. Enforces ownership (users can only view their own orders).

`PUT` — Admin can update any order field. Users can only cancel `pending` orders.

---

#### `app/api/wishlist/route.js`
`GET` — Returns user's wishlist with product details populated.

`POST` — Toggles: if product is already in wishlist, removes it; otherwise adds it. Returns `{ wishlisted: true/false }`.

---

#### `app/api/reviews/route.js`
`POST` — Creates a review. Checks if user has a delivered order with this product to set `verified`. Enforces one-review-per-user-per-product (unique index). After creation, recalculates product's `ratings.average` and `ratings.count`.

`DELETE` — Deletes review by `id` query param. Enforces ownership. Recalculates rating after deletion.

---

#### `app/api/users/profile/route.js`
`GET` — Returns current user (excludes password and refreshTokens).

`PUT` — Updates `name`, `phone`, `avatar` fields.

---

#### `app/api/users/addresses/route.js`
`GET` — Returns user's `addresses` array.

`POST` — Adds a new address subdocument. If `isDefault: true`, clears `isDefault` on all other addresses first.

---

#### `app/api/users/addresses/[id]/route.js`
`PUT` — Updates a specific address subdocument by its `_id`.

`DELETE` — Removes a specific address by pulling it from the `addresses` array.

---

#### `app/api/admin/analytics/route.js`
`GET` (admin only) — Runs 9 parallel MongoDB queries using `Promise.all`:
- Total orders, this-month orders, last-month orders
- Total users, total active products
- Revenue aggregate (all-time + this month, paid orders only)
- Top 5 products by `totalSold`
- Recent 5 orders with user populated
- Orders grouped by `orderStatus`

---

#### `app/api/admin/users/route.js`
`GET` (admin only) — Lists customers (role: "user") with optional name/email search. Excludes password and refresh tokens. Paginated.

---

#### `app/api/seed/route.js`
`POST` — Blocked in production (`NODE_ENV === 'production'`). Drops all collections. Creates 1 admin + 2 customer users. Creates 12 products across all categories with Unsplash image URLs. Creates 12 reviews (2 per top 6 products). Updates product ratings and totalSold counts.

---

### `components/` — React Components

---

#### `components/Providers.js`
Client Component. The app's top-level provider shell. Wraps children with:
- `ThemeProvider` (next-themes) — enables dark/light mode via `attribute="class"`
- `DataInitializer` — an inner component that runs `fetchCart()` and `fetchWishlist()` when the user logs in, ensuring cart and wishlist data is loaded from the server on auth state change
- `Toaster` (react-hot-toast) — global toast notification renderer, positioned at top-center

---

#### `components/layout/Navbar.js`
Client Component. The fixed top navigation bar. Features:
- QASAF brand logo (links to home)
- Desktop category mega-dropdown menu with hover-triggered subcategory lists
- Search bar (expands below navbar when toggled)
- Theme toggle button (sun/moon)
- Wishlist icon link
- Cart icon with live item count badge
- User dropdown (when logged in): links to profile, orders, admin dashboard (if admin), and logout
- Sign In button (when logged out)
- Mobile hamburger menu with full category list and auth links
- Scroll-aware shadow (adds backdrop blur + shadow after 20px scroll)

---

#### `components/layout/Footer.js`
Server Component. The site footer. Contains:
- Brand name + tagline + social icon links (Globe, MessageCircle, Share2 from lucide-react)
- Shop links column (category pages)
- Support links column (size guide, shipping, order tracking, contact, FAQ)
- Contact info column (address, email, phone)
- Copyright bar with Privacy Policy and Terms of Service links

---

#### `components/product/ProductCard.js`
Client Component. The product card shown in all product grids. Features:
- `aspect-[3/4]` image container with `object-cover`
- Hover scale animation on the image
- Discount percentage badge (top-left)
- **Quick Add** button (bottom overlay, appears on hover) — adds first variant to cart
- **Heart button** — toggles wishlist
- Image dot navigation when product has multiple images
- Below image: category label, product name (line-clamp), star rating, price + strike-through compare price
- Navigates to `/products/[slug]` on click

---

#### `components/product/ProductFilters.js`
Client Component. The filter sidebar on the products page. Updates URL query params on every interaction (no form submit — instant filtering). Contains:
- Sort dropdown
- Category buttons (styled as a vertical list, active state highlighted)
- Size buttons (grid of S/M/L/XL)
- Min/Max price inputs
- "Clear" button (removes all params, resets to `/products`)

Uses `useRouter` and `useSearchParams` from `next/navigation` to manage URL state.

---

#### `components/admin/ImageUploader.js`
Client Component. The Cloudinary drag-and-drop image upload widget used in the admin product forms.

**Props:**
- `value` — `string[]` — the current array of image URLs (Cloudinary or otherwise)
- `onChange` — `(urls: string[]) => void` — called whenever the images array changes

**Behaviour:**
- Renders a dashed drop zone. Clicking it opens the file browser; dragging files onto it triggers upload
- Accepts multiple files per upload. Validates each file before sending: images only (`image/*` MIME), max 10 MB
- Files upload one-by-one to `POST /api/upload`. A spinner replaces the drop zone while uploading
- Uses `accessToken` from `authStore` directly (bypasses `authFetch` to avoid the default `Content-Type: application/json` header — multipart uploads must not set a manual Content-Type)
- Handles 401 responses by calling `refreshToken()` from `authStore` and retrying once
- Successfully uploaded URLs are appended to `value` and passed back via `onChange`
- Uploaded images are tracked in a `sessionUploads` ref (a `Set`). On remove:
  - If the image was uploaded in the current session → calls `DELETE /api/upload?publicId=...` to clean up from Cloudinary, then removes from the array
  - If the image was pre-existing (loaded from the DB) → only removes from the array; the Cloudinary asset is left intact until the product save confirms the change
- Preview grid shows thumbnails in a 4-column grid. The first image has a **Main** badge. Hovering reveals an **×** button
- Invalid files and upload errors surface as toast notifications via `react-hot-toast`

---

#### `components/ui/Button.js`
Reusable button component with:
- **Variants:** `primary` (dark fill), `secondary` (border outline), `ghost` (text only), `danger` (red fill)
- **Sizes:** `sm`, `md`, `lg`
- `loading` prop — shows a spinning circle and disables the button
- `disabled` prop — disables with reduced opacity
- All variants adapt for dark mode via Tailwind dark: classes
- Passes through any additional HTML button props

---

#### `components/ui/Input.js`
Reusable text input with:
- Optional `label` above the field
- Red border + error message below when `error` prop is set
- Dark mode compatible
- Focus ring styling
- Passes all native input attributes through

---

#### `components/ui/Badge.js`
Small pill-shaped label component. Variants:
- `default` — neutral gray
- `success` — green
- `warning` — amber
- `danger` — red
- `info` — blue

Used for order statuses, categories, stock levels, and "Verified" review labels.

---

#### `components/ui/Skeleton.js`
Loading placeholder components:
- `Skeleton` — a single animated pulsing gray block (configurable via `className`)
- `ProductCardSkeleton` — composed skeleton matching a product card layout (image block + 3 text lines)
- `ProductGridSkeleton` — renders N `ProductCardSkeleton`s in a responsive grid (default 8)

---

#### `components/ui/Modal.js`
Client Component. Overlay modal dialog:
- Renders nothing when `isOpen` is false
- Locks body scroll when open
- Backdrop (semi-transparent black) closes modal on click
- White/dark card with title bar and × close button
- `size` prop controls max-width: `sm`, `md`, `lg`, `xl`
- Children rendered inside the card body

---

### `lib/` — Server Utilities

---

#### `lib/db.js`
MongoDB connection manager using a global cache pattern. This is the standard approach for Next.js + Mongoose to avoid creating multiple connections during hot reloads in development.

How it works:
- Uses `global.mongoose` to persist the connection across hot module replacements
- If a connection exists, returns it immediately
- If a connection attempt is in-progress, awaits that promise
- If the connection fails, clears the cached promise so the next request retries
- `bufferCommands: false` means Mongoose won't queue operations if disconnected — errors surface immediately

---

#### `lib/auth.js`
JWT and cookie authentication helpers:
- `signAccessToken(payload)` — signs a 15-minute JWT with `JWT_ACCESS_SECRET`
- `signRefreshToken(payload)` — signs a 7-day JWT with `JWT_REFRESH_SECRET`
- `verifyAccessToken(token)` — verifies and decodes access token, returns `null` on failure
- `verifyRefreshToken(token)` — same for refresh token
- `getAuthUser(request)` — extracts Bearer token from `Authorization` header, verifies it, returns decoded payload (or `null`)
- `setRefreshTokenCookie(token)` — sets `refreshToken` as httpOnly, SameSite=lax cookie
- `clearRefreshTokenCookie()` — deletes the cookie
- `getRefreshTokenFromCookie()` — reads the current refresh token from the cookie store

---

#### `lib/cloudinary.js`
Cloudinary v2 SDK singleton. Calls `cloudinary.config()` once with credentials from environment variables (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`) and exports the configured `cloudinary` object.

All upload and delete operations in `app/api/upload/route.js` import from this file. Centralising the config here means credentials are defined in one place and credentials never leak into route files.

---

#### `lib/utils.js`
General-purpose utility functions:
- `successResponse(data, status)` — returns `Response.json({ success: true, ...data })` with the given HTTP status
- `errorResponse(message, status)` — returns `Response.json({ success: false, message })` with the given HTTP status
- `slugify(text)` — converts text to a URL-safe lowercase slug (e.g. "QASAF Linen Shirt" → "qasaf-linen-shirt")
- `formatPrice(amount)` — formats a number as PKR currency using `Intl.NumberFormat`
- `paginate(query, page, limit)` — applies `.skip()` and `.limit()` to a Mongoose query

---

### `models/` — Mongoose Schemas

---

#### `models/User.js`
Mongoose schema for users. Key behaviors:
- `pre('save')` hook — hashes password with bcrypt (12 salt rounds) whenever `password` field is modified
- `comparePassword(candidate)` method — compares a plaintext password against the stored hash
- `toPublic()` method — returns the user object without `password` and `refreshTokens` fields (safe to send to client)
- The `addresses` array uses a nested `addressSchema` subdocument
- `wishlist` stores ObjectId references to the Product collection

---

#### `models/Product.js`
Mongoose schema for products. Key features:
- `variants` is an array of `variantSchema` subdocuments, each with size, color, colorHex, stock
- Full-text index on `name`, `description`, `tags` for search functionality
- Compound index on `category` + `subcategory` for filtered queries
- Individual indexes on `price`, `ratings.average`, `totalSold` for sort performance
- `isActive` field enables soft deletion — inactive products are filtered out in GET queries

---

#### `models/Order.js`
Mongoose schema for orders. Key behaviors:
- `pre('save')` hook — auto-generates a sequential order number (`QSF-000001`, `QSF-000002`, etc.) by counting existing documents
- `items` snapshots `name`, `image`, and `price` from the product at order creation time — this is intentional so order history doesn't change if the product is later modified
- `shippingAddress` is a nested subdocument (not a reference) — same reason: address changes shouldn't affect past orders

---

#### `models/Cart.js`
Mongoose schema for shopping carts. One cart per user (enforced by unique index on `user`). Cart items reference the Product collection for populating. The `price` in each cart item is stored at the time of adding (prevents price changes from silently affecting the cart total display, though the order re-validates).

A virtual `total` property calculates the cart total in JavaScript (not stored in DB).

---

#### `models/Review.js`
Mongoose schema for reviews. A compound unique index on `{ product, user }` enforces the one-review-per-user-per-product rule at the database level. The `verified` field is set by the API based on whether the user has a delivered order containing the reviewed product.

---

### `store/` — Zustand State Stores

---

#### `store/authStore.js`
The global authentication state store. Persisted to `localStorage` via `zustand/middleware/persist` under the key `qasaf-auth`. Contains:
- `user` — the logged-in user object (or `null`)
- `accessToken` — current JWT access token (or `null`)
- `isLoading` — loading flag
- `setAuth(user, token)` — sets user and token after login/register
- `setUser(user)` — updates user object alone (used after profile edits)
- `logout()` — calls `POST /api/auth/logout`, then clears state
- `refreshToken()` — calls `POST /api/auth/refresh`, updates access token, returns it
- `authFetch(url, options)` — a wrapper around `fetch` that:
  1. Attaches `Authorization: Bearer <token>` and `Content-Type: application/json` headers
  2. If response is 401, calls `refreshToken()` and retries once
  3. If refresh fails, clears auth state

  **Note:** For multipart file uploads, `authFetch` is not used because it sets `Content-Type: application/json`. The `ImageUploader` component instead reads `accessToken` directly from the store and calls `fetch` with only the `Authorization` header, letting the browser set the correct multipart boundary.

---

#### `store/cartStore.js`
Client-side cart state. Not persisted (cart is fetched from server on login). Contains:
- `items` — array of populated cart items
- `total` (getter) — calculated from items
- `count` (getter) — total item quantity
- `fetchCart()` — calls `GET /api/cart`, updates items
- `addItem(productId, quantity, size, color)` — calls `POST /api/cart`
- `updateItem(itemId, quantity)` — calls `PUT /api/cart`
- `removeItem(itemId)` — calls `DELETE /api/cart?itemId=...`
- `clearCart()` — clears items locally (called after order placed)

---

#### `store/wishlistStore.js`
Client-side wishlist state. Not persisted (fetched from server on login). Contains:
- `items` — array of wishlisted products
- `isWishlisted(productId)` — checks if a product ID is in the list
- `fetchWishlist()` — calls `GET /api/wishlist`
- `toggleWishlist(productId)` — calls `POST /api/wishlist`, then updates local state optimistically

---

### `scripts/`

---

#### `scripts/seed.mjs`
Standalone ES Module seed script run with `node scripts/seed.mjs` (or `npm run seed`). Does not go through the Next.js server — connects directly to MongoDB. Steps:
1. Connects to `mongodb://localhost:27017/qasaf`
2. Drops all 5 collections
3. Creates 1 admin + 2 customers (with bcrypt-hashed passwords)
4. Creates 12 products across all 5 categories with Unsplash image URLs (replace with Cloudinary URLs for production)
5. Creates 12 reviews (2 per top 6 products)
6. Updates ratings and totalSold on reviewed products
7. Disconnects and logs a summary

---

#### `public/` — Static Assets
Contains SVG placeholder files from the default Next.js template (`file.svg`, `globe.svg`, `vercel.svg`, `window.svg`). These are not used by QASAF and can be deleted. `favicon.ico` is the browser tab icon.

---

## 9. Seeding Real Data

When you're ready to go live with real products, here is the full process.

### 9.1 What "Seeding Real Data" Means

Instead of running the seed script with dummy data, you'll manually insert your real products into MongoDB — with real names, descriptions, real prices, your actual categories, and real image URLs from Cloudinary.

### 9.2 Files to Update

#### `scripts/seed.mjs` — Replace the dummy products array

Open `scripts/seed.mjs` and replace the `products` array with your real products. Images should be Cloudinary `secure_url` values obtained after uploading your product photos via the admin panel or directly via the Cloudinary dashboard.

```js
const products = [
  {
    name: 'Your Real Product Name',
    slug: 'your-real-product-name',       // must be unique, URL-safe lowercase
    description: 'Your actual description...',
    price: 2500,                           // in PKR
    comparePrice: 3000,                    // original price (for discount badge), 0 if none
    category: 'shirts',                    // one of: shirts, t-shirts, polo-shirts, outerwear, trousers
    subcategory: 'Dress Shirts',           // optional subcategory string
    images: [
      'https://res.cloudinary.com/YOUR_CLOUD_NAME/image/upload/v1/qasaf/products/shirt_front.jpg',
      'https://res.cloudinary.com/YOUR_CLOUD_NAME/image/upload/v1/qasaf/products/shirt_back.jpg',
    ],
    variants: [
      { size: 'S',  color: 'White', colorHex: '#FFFFFF', stock: 10 },
      { size: 'M',  color: 'White', colorHex: '#FFFFFF', stock: 15 },
      { size: 'L',  color: 'White', colorHex: '#FFFFFF', stock: 12 },
      { size: 'XL', color: 'White', colorHex: '#FFFFFF', stock: 8  },
      { size: 'S',  color: 'Black', colorHex: '#000000', stock: 10 },
      // ... repeat for each color
    ],
    isFeatured: true,
    tags: ['oxford', 'formal', 'cotton'],
  },
  // ... more products
]
```

#### Files You Can Delete or Leave

| File | Action |
|---|---|
| `app/api/seed/route.js` | **Delete** in production — the HTTP seed endpoint is not needed |
| `scripts/seed.mjs` — dummy data | **Replace** the products/users arrays with real data |
| `public/vercel.svg`, `globe.svg`, etc. | **Delete** — unused default Next.js assets |

#### Files You Do NOT Need to Change

- All API routes — they're generic and work with any product data
- All frontend pages and components — data-driven, no hardcoded products
- Models — schemas are designed to be flexible
- `lib/`, `store/` — no dummy data anywhere

### 9.3 Updating Admin Password

In `.env`, update:
```
ADMIN_EMAIL=your@email.com
ADMIN_PASSWORD=YourStrongPassword123!
```

Then re-run `npm run seed` — this recreates the admin with the new credentials.

### 9.4 Remove Demo Credentials

In `app/login/page.js`, delete or comment out the demo credentials box:

```jsx
// DELETE THIS ENTIRE BLOCK before going live:
<div className="mt-4 p-4 bg-neutral-50 ...">
  <p>Demo credentials:</p>
  ...
</div>
```

---

## 10. Cloud Image Storage

### 10.1 Architecture Overview

QASAF uses **Cloudinary** as its image storage and CDN. The integration is fully implemented — no additional setup is required beyond adding your Cloudinary credentials to `.env`.

```
Admin uploads photo in browser
    ↓
POST /api/upload  (multipart/form-data)
    ↓
lib/cloudinary.js  (Cloudinary v2 SDK, server-side)
    ↓
cloudinary.uploader.upload_stream()
    ↓
Cloudinary CDN  (stores the file, returns secure_url)
    ↓
secure_url stored in product.images[] in MongoDB
    ↓
<Image src={url} />  loads from res.cloudinary.com
```

MongoDB stores only the URL string. The actual file lives in Cloudinary. This is the correct architecture.

### 10.2 Cloudinary Setup (Required Before Uploading)

#### Step 1 — Create a Free Account

1. Go to [cloudinary.com](https://cloudinary.com) and sign up
2. The free tier includes 25 GB storage and 25 GB bandwidth per month — more than enough for a clothing brand starting out
3. On your dashboard, find your:
   - **Cloud Name**
   - **API Key**
   - **API Secret**

#### Step 2 — Add Credentials to .env

Open `.env` and fill in the three placeholder values:

```env
CLOUDINARY_CLOUD_NAME=your_actual_cloud_name
CLOUDINARY_API_KEY=your_actual_api_key
CLOUDINARY_API_SECRET=your_actual_api_secret
```

That's all. The upload endpoint and admin image uploader are already wired up.

#### Step 3 — Restart the Dev Server

```bash
npm run dev
```

Environment variable changes require a server restart to take effect.

### 10.3 How the Upload Works (Technical Detail)

**`lib/cloudinary.js`**

Configures the Cloudinary v2 SDK once using `process.env` values and exports the configured instance. All routes import from this singleton.

**`POST /api/upload`**

```
1. Verify admin JWT (403 if not admin)
2. Parse multipart/form-data → get the "file" field
3. Validate: must be image/*, must be ≤ 10 MB
4. file.arrayBuffer() → Buffer
5. cloudinary.uploader.upload_stream(
     { folder: 'qasaf/products', transformation: [{ quality: 'auto', fetch_format: 'auto' }] },
     callback
   ).end(buffer)
6. Return { url: result.secure_url, publicId: result.public_id }
```

The `quality: auto` and `fetch_format: auto` transformations tell Cloudinary to:
- Serve WebP to browsers that support it (smaller files, same quality)
- Automatically pick the best compression level without visible quality loss

**`DELETE /api/upload?publicId=...`**

```
1. Verify admin JWT
2. cloudinary.uploader.destroy(publicId)
3. Return { deleted: true }
```

**`components/admin/ImageUploader.js`**

```
On file select/drop:
    → validate (image/*, ≤ 10 MB)
    → fetch('/api/upload', { method: 'POST', body: FormData, headers: { Authorization } })
    → on success: add url to images array, add url to sessionUploads Set
    → on 401: refreshToken(), retry once

On image remove:
    → if url in sessionUploads:
        → fetch DELETE /api/upload?publicId=...  (cleanup)
        → remove from sessionUploads
    → remove url from images array via onChange()
```

### 10.4 Folder Structure in Cloudinary

All uploads go into `qasaf/products/`. In the Cloudinary Media Library you will see:

```
qasaf/
└── products/
    ├── abc123.jpg
    ├── def456.jpg
    └── ...
```

To change the folder, edit the `folder` option in `app/api/upload/route.js`:

```js
cloudinary.uploader.upload_stream(
  { folder: 'qasaf/products', ... }
)
```

### 10.5 Deleting Images (Orphan Cleanup)

The uploader cleans up images that were uploaded in the current session but removed before the product was saved. However, images that were previously saved to a product and later removed during an edit are **not** automatically deleted from Cloudinary — they are removed from the product's `images[]` array in MongoDB, but the Cloudinary asset remains.

To clean up orphaned assets periodically:
1. Log in to your Cloudinary dashboard
2. Go to **Media Library → qasaf/products**
3. Filter by "Unused assets" if you have the Media Analysis add-on, or delete manually

Alternatively, implement a cleanup job that compares all Cloudinary `public_id` values in the folder against all `images[]` values in MongoDB and deletes the difference.

### 10.6 Next.js Image Component Configuration

`next.config.mjs` allows images from both Cloudinary and Unsplash:

```js
images: {
  remotePatterns: [
    { protocol: 'https', hostname: 'images.unsplash.com' },  // seeded dummy data
    { protocol: 'https', hostname: 'res.cloudinary.com' },   // real uploads
  ],
}
```

Once all products have real Cloudinary images and the seed data is replaced, remove the Unsplash entry.

### 10.7 Alternative: AWS S3 + CloudFront

If you prefer AWS for higher-volume production use, here is the approach. The existing Cloudinary integration would need to be replaced.

#### Step 1 — Create S3 Bucket

1. Go to AWS Console → S3 → Create Bucket
2. Name it `qasaf-product-images`
3. Uncheck "Block all public access"
4. Enable CORS on the bucket:
```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST"],
    "AllowedOrigins": ["https://yourdomain.com"],
    "ExposeHeaders": []
  }
]
```

#### Step 2 — Install AWS SDK

```bash
npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
```

#### Step 3 — Add Environment Variables

```env
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_REGION=ap-south-1
AWS_S3_BUCKET=qasaf-product-images
```

#### Step 4 — Replace Upload Route

Replace `app/api/upload/route.js` with a pre-signed URL approach:

```js
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { getAuthUser } from '@/lib/auth'
import { successResponse, errorResponse } from '@/lib/utils'

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
})

export async function POST(request) {
  const user = await getAuthUser(request)
  if (!user || user.role !== 'admin') return errorResponse('Unauthorized', 403)

  const { filename, contentType } = await request.json()
  const key = `products/${Date.now()}-${filename}`

  const command = new PutObjectCommand({
    Bucket: process.env.AWS_S3_BUCKET,
    Key: key,
    ContentType: contentType,
  })

  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 3600 })
  const imageUrl = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`

  return successResponse({ uploadUrl, imageUrl }, 201)
}
```

With this approach, the browser uploads the file **directly to S3** using the pre-signed URL, then stores `imageUrl` in MongoDB. The server never receives the file bytes — better for large files and serverless environments.

#### Step 5 — Update next.config.mjs

```js
remotePatterns: [
  {
    protocol: 'https',
    hostname: `${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com`,
  },
]
```

---

## 11. Deployment Guide

### 11.1 Prepare for Production

Before deploying, complete these steps:

**1. Set strong secrets in `.env`:**
```bash
# Generate secure secrets:
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```
Replace `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` with the output.

**2. Remove development-only code:**
- Delete `app/api/seed/route.js`
- Remove demo credentials block from `app/login/page.js`
- Remove the seed note from `app/page.js` (the "Run POST /api/seed" message)

**3. Use MongoDB Atlas (cloud MongoDB) instead of localhost:**
- Sign up at [mongodb.com/atlas](https://mongodb.com/atlas)
- Create a free M0 cluster
- Add a database user
- Whitelist your server IPs (or 0.0.0.0/0 for Vercel)
- Copy the connection string: `mongodb+srv://user:pass@cluster.mongodb.net/qasaf`
- Set `MONGODB_URI=mongodb+srv://...` in your production environment

**4. Build and test locally:**
```bash
npm run build
npm start
```
Fix any build errors before deploying.

---

### 11.2 Option A: Deploy to Vercel (Recommended)

Vercel is the company behind Next.js and offers the best native integration.

#### Step 1 — Push to GitHub

```bash
cd /home/furqan-ali/projects/qasaf-clothing-brand
git init
git add .
git commit -m "Initial production build"
git remote add origin https://github.com/YOUR_USERNAME/qasaf-clothing-brand.git
git push -u origin main
```

#### Step 2 — Import to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click **Add New Project**
3. Select your `qasaf-clothing-brand` repository
4. Framework is auto-detected as **Next.js**
5. Click **Deploy** — Vercel runs `npm run build` automatically

#### Step 3 — Add Environment Variables

In Vercel dashboard → Project → Settings → Environment Variables, add all variables from your `.env`:

```
MONGODB_URI                          mongodb+srv://...
JWT_ACCESS_SECRET                    <64-char random string>
JWT_REFRESH_SECRET                   <64-char random string>
NEXT_PUBLIC_APP_URL                  https://qasaf.vercel.app
STRIPE_SECRET_KEY                    sk_live_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY   pk_live_...
CLOUDINARY_CLOUD_NAME                your_cloud_name
CLOUDINARY_API_KEY                   your_api_key
CLOUDINARY_API_SECRET                your_api_secret
ADMIN_EMAIL                          admin@qasaf.com
ADMIN_PASSWORD                       YourStrongAdminPassword!
```

#### Step 4 — Redeploy

After adding env vars, go to **Deployments** → click the latest deployment → **Redeploy**.

#### Step 5 — Seed Production Database

Run the seed script locally pointing at your Atlas URI:

```bash
MONGODB_URI="mongodb+srv://..." node scripts/seed.mjs
```

Your site is now live at `https://qasaf.vercel.app` (or your custom domain).

#### Step 6 — Custom Domain (Optional)

In Vercel → Project → Settings → Domains, add your domain (e.g. `qasaf.pk`). Update your DNS provider to point to Vercel's servers.

---

### 11.3 Option B: Deploy to a VPS (DigitalOcean / Linode / AWS EC2)

For full control over the server.

#### Step 1 — Provision a Server

Recommended: **DigitalOcean Droplet** — Ubuntu 22.04, 2 GB RAM minimum.

```bash
# SSH into your server
ssh root@YOUR_SERVER_IP

# Install Node.js via nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.bashrc
nvm install 20
nvm use 20

# Install PM2
npm install -g pm2

# Install MongoDB (or use Atlas)
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

#### Step 2 — Clone and Build

```bash
git clone https://github.com/YOUR_USERNAME/qasaf-clothing-brand.git
cd qasaf-clothing-brand
npm install
```

Create `.env` with production values:
```bash
nano .env
```

```bash
npm run build
```

#### Step 3 — Run with PM2

```bash
pm2 start npm --name "qasaf" -- start
pm2 startup
pm2 save
```

The app runs on port 3000. PM2 keeps it alive and restarts it on crashes.

#### Step 4 — Nginx Reverse Proxy

```bash
sudo apt install nginx
sudo nano /etc/nginx/sites-available/qasaf
```

Paste:
```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/qasaf /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### Step 5 — SSL with Let's Encrypt

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

Certbot auto-renews certificates. Your site is now live on HTTPS.

#### Step 6 — CI/CD with GitHub Actions

```yaml
# .github/workflows/deploy.yml
name: Deploy to VPS

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Deploy via SSH
        uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.SERVER_IP }}
          username: root
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          script: |
            cd /root/qasaf-clothing-brand
            git pull origin main
            npm install
            npm run build
            pm2 restart qasaf
```

---

### 11.4 Environment Variables Checklist

| Variable | Dev Value | Production Value |
|---|---|---|
| `MONGODB_URI` | `mongodb://localhost:27017/qasaf` | `mongodb+srv://...` (Atlas) |
| `JWT_ACCESS_SECRET` | any string | 64+ char random string |
| `JWT_REFRESH_SECRET` | any string | 64+ char random string |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | `https://yourdomain.com` |
| `STRIPE_SECRET_KEY` | `sk_test_dummy...` | `sk_live_...` (real Stripe key) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | `pk_test_dummy...` | `pk_live_...` |
| `CLOUDINARY_CLOUD_NAME` | `your_cloud_name` | Your Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | `your_api_key` | Your Cloudinary API key |
| `CLOUDINARY_API_SECRET` | `your_api_secret` | Your Cloudinary API secret |
| `ADMIN_EMAIL` | `admin@qasaf.com` | Your real admin email |
| `ADMIN_PASSWORD` | `Admin@123456` | Strong password |
| `NODE_ENV` | `development` (auto) | `production` (auto) |

---

### 11.5 Production Checklist

Before going live, verify:

- [ ] All `.env` secrets replaced with strong random values
- [ ] `MONGODB_URI` points to Atlas, not localhost
- [ ] Cloudinary credentials added to production environment
- [ ] `app/api/seed/route.js` deleted
- [ ] Demo credentials removed from `app/login/page.js`
- [ ] `npm run build` completes with zero errors
- [ ] All product images uploaded to Cloudinary via admin panel
- [ ] Unsplash dummy images replaced with real Cloudinary URLs in seeded data
- [ ] `next.config.mjs` — Unsplash entry removed once no Unsplash images remain
- [ ] Stripe live keys configured
- [ ] MongoDB Atlas IP whitelist configured
- [ ] HTTPS enabled (Let's Encrypt or Vercel automatic)
- [ ] Admin account created with a secure password
- [ ] Real product data seeded

---

*End of QASAF Documentation — v1.1.0*
