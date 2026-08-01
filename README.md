# 🛍️ EcomStore — Full Stack E-commerce Application

> **CodeAlpha Full Stack Development Internship Project**
> A complete, production-quality e-commerce platform built with React.js, Node.js, Express.js, and MongoDB.

---

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Deployment](#deployment)
- [Screenshots](#screenshots)

---

## 🎯 Project Overview

EcomStore is a fully-featured e-commerce platform with separate customer-facing and admin interfaces. It implements all standard e-commerce workflows: product browsing, cart management, secure checkout, order tracking, and a full admin panel for store management.

### Credentials (after seeding)

| Role     | Email                      | Password        |
|----------|----------------------------|-----------------|
| Admin    | admin@ecomstore.com        | Admin@123456    |
| Customer | customer@ecomstore.com     | Customer@123456 |

---

## ✨ Features

### Customer Side
- 🏠 **Home Page** — Hero banner, featured products, categories, new arrivals, trust badges
- 🔍 **Product Search** — Full-text search across name, description, brand, tags
- 🎛️ **Product Filtering** — By category, price range, rating, stock status, featured
- 📦 **Product Details** — Image gallery, variants, reviews, related products
- 🛒 **Shopping Cart** — Add/update/remove items, persistent across sessions
- ♥ **Wishlist** — Save favourite products, sync with account
- 💳 **Checkout** — 3-step flow: shipping → payment → review
- 📬 **Order History** — Full order tracking with status timeline
- 👤 **User Profile** — Avatar upload, phone, change password
- 📍 **Address Management** — Multiple saved shipping addresses

### Admin Panel
- 📊 **Dashboard** — Revenue, orders, users, top products, low stock alerts
- 📦 **Product Management** — Full CRUD with image upload, variants, featured toggle
- 📂 **Category Management** — Create/edit/delete with images and sort order
- 🛒 **Order Management** — Status updates, tracking numbers, carrier info
- 👥 **User Management** — View, activate/deactivate, delete users

### Authentication & Security
- 🔐 JWT-based authentication with 30-day expiry
- 🔒 Password hashing with bcrypt (12 salt rounds)
- 🛡️ Protected routes (customer + admin)
- 🚦 Rate limiting (100 req/10 min)
- 🪖 Security headers via Helmet.js
- ✅ Input validation with express-validator

---

## 🛠️ Tech Stack

### Frontend
| Technology       | Purpose                        |
|-----------------|-------------------------------|
| React 18         | UI framework                  |
| React Router v6  | Client-side routing            |
| Axios            | HTTP client                   |
| React Hot Toast  | Notification system            |
| React Helmet     | SEO meta tags                 |
| CSS Custom Props | Design system / theming        |

### Backend
| Technology         | Purpose                       |
|-------------------|------------------------------|
| Node.js 18+        | Runtime                       |
| Express.js 4       | Web framework                 |
| Mongoose 8         | MongoDB ODM                   |
| JWT                | Authentication tokens         |
| bcryptjs           | Password hashing              |
| Multer             | File upload handling          |
| Cloudinary         | Cloud image storage           |
| Nodemailer         | Transactional email           |
| Helmet             | HTTP security headers         |
| express-rate-limit | API rate limiting             |
| Morgan             | HTTP request logging          |

### Database
| Technology | Purpose              |
|-----------|---------------------|
| MongoDB    | Primary database     |
| Mongoose   | Schema + validation  |

---

## 📁 Project Structure

```
E-commerce Store/
├── server/                          # Backend API
│   ├── config/
│   │   ├── db.js                    # MongoDB connection
│   │   └── cloudinary.js            # Cloudinary + Multer config
│   ├── controllers/
│   │   ├── authController.js        # Register, login, password reset
│   │   ├── userController.js        # Profile, addresses, wishlist
│   │   ├── productController.js     # Product CRUD + search
│   │   ├── categoryController.js    # Category CRUD
│   │   ├── orderController.js       # Order processing
│   │   ├── reviewController.js      # Product reviews
│   │   ├── adminController.js       # Admin dashboard + management
│   │   └── uploadController.js      # File upload endpoints
│   ├── middlewares/
│   │   ├── auth.js                  # JWT protect + optionalAuth
│   │   ├── admin.js                 # Role-based access control
│   │   ├── errorHandler.js          # Global error formatter
│   │   ├── upload.js                # Multer middleware wrappers
│   │   └── validate.js              # express-validator checker
│   ├── models/
│   │   ├── User.js                  # User schema + JWT methods
│   │   ├── Product.js               # Product schema + text index
│   │   ├── Category.js              # Category schema + slug
│   │   ├── Order.js                 # Order schema + lifecycle
│   │   └── Review.js                # Review schema + rating calc
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── productRoutes.js
│   │   ├── categoryRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── reviewRoutes.js
│   │   ├── adminRoutes.js
│   │   └── uploadRoutes.js
│   ├── utils/
│   │   ├── sendEmail.js             # Nodemailer email utility
│   │   ├── helpers.js               # Shared helper functions
│   │   └── seeder.js                # Database seeder
│   ├── uploads/                     # Local file uploads (dev)
│   ├── server.js                    # App entry point
│   ├── package.json
│   └── .env
│
└── client/                          # Frontend React App
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── assets/
    │   ├── components/
    │   │   ├── common/
    │   │   │   ├── ProtectedRoute.js
    │   │   │   ├── Spinner.js
    │   │   │   ├── Pagination.js
    │   │   │   └── StarRating.js
    │   │   ├── product/
    │   │   │   ├── ProductCard.js
    │   │   │   └── ProductCard.css
    │   │   └── cart/
    │   │       ├── CartItem.js
    │   │       └── CartItem.css
    │   ├── context/
    │   │   ├── AuthContext.js       # Auth state + JWT
    │   │   ├── CartContext.js       # Cart state + localStorage
    │   │   └── WishlistContext.js   # Wishlist state
    │   ├── hooks/
    │   │   ├── useFetch.js
    │   │   ├── useProducts.js
    │   │   ├── useDebounce.js
    │   │   ├── useLocalStorage.js
    │   │   ├── useClickOutside.js
    │   │   ├── useScrollTop.js
    │   │   └── useForm.js
    │   ├── layouts/
    │   │   ├── Navbar.js / .css
    │   │   ├── Footer.js / .css
    │   │   ├── MainLayout.js
    │   │   └── AdminLayout.js / .css
    │   ├── pages/
    │   │   ├── auth/
    │   │   │   ├── LoginPage.js
    │   │   │   ├── RegisterPage.js
    │   │   │   └── AuthPages.css
    │   │   ├── customer/
    │   │   │   ├── HomePage.js / .css
    │   │   │   ├── ProductsPage.js / .css
    │   │   │   ├── ProductDetailPage.js / .css
    │   │   │   ├── CartPage.js / .css
    │   │   │   ├── CheckoutPage.js / .css
    │   │   │   ├── OrdersPage.js / .css
    │   │   │   ├── ProfilePage.js / .css
    │   │   │   └── WishlistPage.js
    │   │   └── admin/
    │   │       ├── AdminDashboard.js
    │   │       ├── AdminProducts.js
    │   │       ├── AdminCategories.js
    │   │       ├── AdminOrders.js
    │   │       ├── AdminUsers.js
    │   │       └── AdminPages.css
    │   ├── services/
    │   │   ├── api.js               # Axios instance + interceptors
    │   │   ├── productService.js
    │   │   ├── categoryService.js
    │   │   ├── orderService.js
    │   │   ├── reviewService.js
    │   │   ├── userService.js
    │   │   └── adminService.js
    │   ├── styles/
    │   │   └── index.css            # Global design system
    │   ├── App.js                   # Root component + all routes
    │   └── index.js                 # React entry point
    ├── package.json
    └── .env
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone / Open the project

```bash
cd "E-commerce Store"
```

### 2. Install server dependencies

```bash
cd server
npm install
```

### 3. Configure environment variables

```bash
# Copy the example file and fill in your values
cp .env.example .env
```

Edit `server/.env` — at minimum set `MONGO_URI`.

### 4. Seed the database

```bash
npm run seed
```

This creates the admin user, sample customer, 6 categories, and 8 products.

### 5. Start the backend

```bash
npm run dev       # development (nodemon)
# or
npm start         # production
```

Backend runs at **http://localhost:5000**

### 6. Install client dependencies

```bash
cd ../client
npm install
```

### 7. Start the frontend

```bash
npm start
```

Frontend runs at **http://localhost:3000**

---

## 🔑 Environment Variables

All variables live in `server/.env`. See `server/.env.example` for the full list.

| Variable                  | Required | Description                        |
|--------------------------|----------|------------------------------------|
| `PORT`                    | No       | Server port (default: 5000)        |
| `MONGO_URI`               | **Yes**  | MongoDB connection string          |
| `JWT_SECRET`              | **Yes**  | Secret key for JWT signing         |
| `JWT_EXPIRE`              | No       | Token expiry (default: 30d)        |
| `CLOUDINARY_CLOUD_NAME`   | No       | Cloudinary cloud name              |
| `CLOUDINARY_API_KEY`      | No       | Cloudinary API key                 |
| `CLOUDINARY_API_SECRET`   | No       | Cloudinary API secret              |
| `SMTP_HOST`               | No       | SMTP server host                   |
| `SMTP_EMAIL`              | No       | Sender email address               |
| `SMTP_PASSWORD`           | No       | Email app password                 |
| `CLIENT_URL`              | No       | Frontend URL for CORS              |
| `ADMIN_EMAIL`             | No       | Seed admin email                   |
| `ADMIN_PASSWORD`          | No       | Seed admin password                |

> **Note:** If Cloudinary is not configured, images are stored in `server/uploads/` locally.

---

## 📖 API Documentation

See [API_DOCS.md](./API_DOCS.md) for the full REST API reference.

Base URL: `http://localhost:5000/api`

---

## 🗃️ Database Schema

See [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) for the full schema reference.

---

## 🚢 Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for full deployment instructions (Railway, Render, Vercel, MongoDB Atlas).

---

## 📜 License

MIT — Built for CodeAlpha Full Stack Development Internship.
