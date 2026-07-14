# Noor — Full Stack E-Commerce System (MERN)

A production-ready, full-featured e-commerce platform built with **MongoDB Atlas, Express.js, React.js, and Node.js**. Designed with a modern, clean, Gen-Z aesthetic — eye-catching, responsive, and fully functional across all user roles.

> Built for the **Axorvian Internship Program** — Full Stack E-Commerce System task.

---

## Table of Contents
1. [Project Overview](#project-overview)
2. [Live Demo & Quick Start](#live-demo--quick-start)
3. [Technologies Used](#technologies-used)
4. [Folder Structure](#folder-structure)
5. [Database Schema](#database-schema)
6. [API Documentation](#api-documentation)
7. [Features](#features)
8. [Installation & Execution](#installation--execution)
9. [Bonus Features](#bonus-features)
10. [Screenshots](#screenshots)

---

## Project Overview

**Noor** is a complete online shopping platform that lets customers browse products, manage carts and wishlists, place orders, and track deliveries — while giving administrators a full dashboard for managing products, categories, orders, users, and sales analytics.

The project is structured as a true MERN stack:
- **Frontend** (root directory): React + Vite + Tailwind CSS — a modern, responsive SPA.
- **Backend** (`/server`): Express.js REST API with Mongoose ODM, JWT auth, RBAC, file uploads, and more.

The frontend ships with a **built-in mock API** (localStorage-backed) so the entire UI is fully demonstrable without a database. When `VITE_API_URL` is set, the frontend talks to the real Express backend instead.

### Demo Accounts
| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@noor.shop` | `admin123` |
| User | `demo@noor.shop` | `demo123` |

---

## Live Demo & Quick Start

The frontend runs immediately in development mode — no database required to explore the UI:

```bash
npm install
npm run dev
```

Open the app, sign in with the demo account, and explore all features. To connect the real backend:

```bash
# Terminal 1 — backend
cd server
cp .env.example .env   # edit MONGO_URI with your Atlas connection string
npm install
npm run seed           # seed sample data
npm run dev

# Terminal 2 — frontend
# Create a .env file in the root with:
#   VITE_API_URL=http://localhost:5000/api
npm run dev
```

---

## Technologies Used

### Frontend
| Technology | Purpose |
|---|---|
| **React 18** | UI library |
| **Vite** | Build tool & dev server |
| **Tailwind CSS** | Utility-first styling |
| **React Router v6** | Client-side routing |
| **Zustand** | Lightweight state management |
| **TanStack Query** | Server state & caching |
| **Framer Motion** | Animations & micro-interactions |
| **Recharts** | Admin dashboard charts |
| **Lucide React** | Icon system |

### Backend
| Technology | Purpose |
|---|---|
| **Node.js** | JavaScript runtime |
| **Express.js** | Web framework |
| **MongoDB Atlas** | Cloud database |
| **Mongoose** | ODM for MongoDB |
| **JWT (jsonwebtoken)** | Authentication tokens |
| **bcryptjs** | Password hashing |
| **Multer** | File upload handling |
| **Cloudinary** | Cloud image storage (optional) |
| **Nodemailer** | Email notifications (optional) |
| **Stripe** | Payment gateway (optional) |
| **Helmet, CORS, express-rate-limit** | Security middleware |
| **express-mongo-sanitize, validator** | Input sanitization & validation |

---

## Folder Structure

```
noor-ecommerce/
├── index.html                  # Vite HTML entry
├── package.json                # Frontend dependencies
├── vite.config.js              # Vite configuration
├── tailwind.config.js          # Tailwind theme & design tokens
├── postcss.config.js
├── .env                        # Frontend env (VITE_API_URL)
│
├── public/
│   └── favicon.svg
│
├── src/                        # ── Frontend source ──
│   ├── main.jsx                # React entry point
│   ├── App.jsx                 # Routes & protected route guards
│   ├── index.css               # Global styles & Tailwind layers
│   │
│   ├── api/
│   │   ├── client.js           # API client (mock + real backend proxy)
│   │   └── seed.js             # Seed data for mock API
│   │
│   ├── store/
│   │   └── index.js            # Zustand stores (auth, cart, wishlist, toast)
│   │
│   ├── lib/
│   │   └── utils.js            # Helpers (formatPrice, dates, status colors)
│   │
│   ├── components/
│   │   ├── Navbar.jsx          # Responsive nav with search & cart badge
│   │   ├── Footer.jsx
│   │   ├── ProductCard.jsx     # Reusable product card
│   │   ├── Breadcrumbs.jsx
│   │   ├── Spinner.jsx         # Loading & empty states
│   │   ├── Toaster.jsx         # Toast notifications
│   │   └── AuthLayout.jsx      # Split-screen layout for auth pages
│   │
│   └── pages/
│       ├── Home.jsx            # Landing page with hero, categories, featured
│       ├── Shop.jsx            # Product listing with filters/sort/pagination
│       ├── Categories.jsx       # Category browse grid
│       ├── ProductDetail.jsx   # Gallery, reviews, add-to-cart, related
│       ├── Cart.jsx            # Cart management
│       ├── Wishlist.jsx        # Saved items
│       ├── Checkout.jsx        # Shipping + payment flow
│       ├── OrderConfirmation.jsx
│       ├── Orders.jsx          # Order history list
│       ├── OrderDetail.jsx     # Order tracking timeline
│       ├── Profile.jsx         # Profile management
│       ├── Login.jsx
│       ├── Register.jsx
│       ├── ForgotPassword.jsx
│       ├── ResetPassword.jsx
│       ├── NotFound.jsx
│       │
│       └── admin/
│           ├── AdminLayout.jsx # Sidebar admin shell
│           ├── AdminDashboard.jsx  # Stats + charts
│           ├── AdminProducts.jsx   # Product CRUD
│           ├── AdminCategories.jsx # Category management
│           ├── AdminOrders.jsx     # Order status management
│           ├── AdminUsers.jsx      # User management & RBAC
│           └── AdminReports.jsx    # Sales reports & analytics
│
└── server/                     # ── Backend (Express + Mongoose) ──
    ├── package.json
    ├── server.js               # Express app entry
    ├── seed.js                 # Database seeder
    ├── .env.example
    │
    ├── config/
    │   └── index.js            # Env config & DB connection
    │
    ├── models/                 # Mongoose schemas
    │   ├── User.js
    │   ├── Category.js
    │   ├── Product.js           # (includes embedded Review sub-schema)
    │   ├── Order.js
    │   ├── Cart.js
    │   └── Wishlist.js
    │
    ├── controllers/            # Route logic
    │   ├── authController.js
    │   ├── productController.js
    │   ├── categoryController.js
    │   ├── cartController.js
    │   ├── wishlistController.js
    │   ├── orderController.js
    │   └── adminController.js
    │
    ├── routes/
    │   └── index.js            # All API routes
    │
    ├── middleware/
    │   ├── auth.js            # JWT protect + admin guard
    │   ├── upload.js          # Multer + Cloudinary
    │   └── error.js           # Centralized error handling
    │
    └── utils/
        └── email.js           # Nodemailer helper
```

---

## Database Schema

### User
| Field | Type | Notes |
|---|---|---|
| `name` | String | Required |
| `email` | String | Required, unique, validated |
| `password` | String | Required, hashed (bcrypt), min 6 chars |
| `role` | String | `user` \| `admin` (default: `user`) |
| `avatar` | String | URL |
| `phone` | String | Optional |
| `address` | String | Optional |
| `resetPasswordToken` | String | Hashed reset token |
| `resetPasswordExpires` | Date | 15-min expiry |
| `timestamps` | | `createdAt`, `updatedAt` |

### Category
| Field | Type | Notes |
|---|---|---|
| `name` | String | Required, unique |
| `slug` | String | Auto-generated from name, unique |
| `description` | String | |
| `icon` | String | Icon name |

### Product
| Field | Type | Notes |
|---|---|---|
| `name` | String | Required |
| `slug` | String | Auto-generated, unique |
| `description` | String | Required |
| `price` | Number | Required, min 0 |
| `comparePrice` | Number | Optional (for discounts) |
| `category` | ObjectId | Ref → Category |
| `brand` | String | |
| `images` | [String] | Image URLs |
| `stock` | Number | Required, min 0 |
| `sold` | Number | Incremented on order |
| `rating` | Number | Auto-calculated from reviews |
| `numReviews` | Number | Auto-calculated |
| `reviews` | [Review] | Embedded sub-documents |
| `isFeatured` | Boolean | For homepage showcase |
| `timestamps` | | |

**Review (embedded in Product):**
| Field | Type |
|---|---|
| `user` | ObjectId (ref User) |
| `name` | String |
| `rating` | Number (1–5) |
| `comment` | String |
| `timestamps` | |

### Order
| Field | Type | Notes |
|---|---|---|
| `user` | ObjectId | Ref → User |
| `items` | [OrderItem] | product, name, price, qty, image |
| `shipping` | Object | name, phone, address, city, state, zip, country |
| `paymentMethod` | String | `card` \| `cod` |
| `paymentStatus` | String | `pending` \| `paid` \| `failed` |
| `stripePaymentIntentId` | String | For Stripe integration |
| `subtotal` | Number | |
| `shippingCost` | Number | Free over $500 |
| `tax` | Number | 5% |
| `total` | Number | |
| `status` | String | `pending` → `processing` → `shipped` → `delivered` (or `cancelled`) |
| `timestamps` | | |

### Cart
| Field | Type | Notes |
|---|---|---|
| `user` | ObjectId | Unique, ref → User |
| `items` | [{ product, qty }] | |

### Wishlist
| Field | Type | Notes |
|---|---|---|
| `user` | ObjectId | Unique, ref → User |
| `products` | [ObjectId] | Ref → Product |

---

## API Documentation

Base URL: `http://localhost:5000/api`

### Authentication
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Register new user |
| `POST` | `/auth/login` | Public | Login, returns JWT |
| `GET` | `/auth/me` | Auth | Get current user |
| `PUT` | `/auth/profile` | Auth | Update profile |
| `POST` | `/auth/forgot-password` | Public | Request reset token |
| `POST` | `/auth/reset-password` | Public | Reset with token |

### Products
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/products` | Public | List with filters, sort, pagination |
| `GET` | `/products/:id` | Public | Single product (by ID or slug) |
| `GET` | `/products/:id/related` | Public | Related products |
| `POST` | `/products/:id/reviews` | Auth | Add a review |

**Query params for `/products`:** `search`, `category`, `minPrice`, `maxPrice`, `inStock`, `featured`, `sort` (`popular` \| `newest` \| `price_asc` \| `price_desc` \| `rating`), `page`, `limit`

### Categories
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/categories` | Public | All categories |
| `GET` | `/categories/:id` | Public | Single category |

### Cart
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/cart` | Auth | Get cart |
| `POST` | `/cart` | Auth | Add item `{ productId, qty }` |
| `PUT` | `/cart` | Auth | Update qty `{ productId, qty }` |
| `DELETE` | `/cart/:productId` | Auth | Remove item |
| `DELETE` | `/cart` | Auth | Clear cart |

### Wishlist
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/wishlist` | Auth | Get wishlist |
| `POST` | `/wishlist` | Auth | Toggle `{ productId }` |

### Orders
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/orders` | Auth | Create order `{ shipping, paymentMethod }` |
| `GET` | `/orders` | Auth | My order history |
| `GET` | `/orders/:id` | Auth | Single order |

### Admin
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/admin/stats` | Admin | Dashboard statistics |
| `GET` | `/admin/users` | Admin | List users |
| `PUT` | `/admin/users/:id` | Admin | Update user (role, etc.) |
| `DELETE` | `/admin/users/:id` | Admin | Delete user |
| `GET` | `/admin/orders` | Admin | All orders |
| `PUT` | `/admin/orders/:id` | Admin | Update order status |
| `POST` | `/admin/products` | Admin | Create product |
| `PUT` | `/admin/products/:id` | Admin | Update product |
| `DELETE` | `/admin/products/:id` | Admin | Delete product |
| `POST` | `/admin/categories` | Admin | Create category |
| `PUT` | `/admin/categories/:id` | Admin | Update category |
| `DELETE` | `/admin/categories/:id` | Admin | Delete category |

### Upload
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/upload` | Auth | Upload image (multipart `image` field) |

### Response Format
All API responses follow a consistent envelope:
```json
{ "success": true, "data": { ... } }
```
Errors:
```json
{ "success": false, "message": "Error description" }
```

---

## Features

### Authentication
- JWT-based login & registration with hashed passwords (bcrypt)
- Forgot password → secure reset token (15-min expiry)
- Reset password flow
- Protected routes (auth required) + role-based access (admin-only)

### User Features
- Browse all products with pagination
- Search by name, description, or brand
- Filter by category, price range, availability
- Sort by price, rating, date, popularity
- Product detail page with image gallery & reviews
- Add/manage wishlist (heart toggle)
- Add to cart, update quantities, remove items
- Checkout with shipping details & payment method selection
- Order confirmation page
- Full order history with visual tracking timeline
- Profile management (name, email, phone, address, avatar)

### Admin Features
- Dashboard with revenue, order, product & user stats
- Revenue trend chart (last 7 days)
- Order status distribution (pie chart)
- Sales by category (bar chart)
- Low-stock alerts
- Recent orders table
- Product CRUD (create, edit, delete) with image URLs
- Category management (create, delete)
- Order status management (inline dropdown)
- User management with role toggle (promote/demote admin)
- Sales reports with monthly revenue & order charts
- Top-selling products list
- CSV export of orders

### Frontend
- Fully responsive (mobile, tablet, desktop)
- Modern Gen-Z aesthetic with orange/cyan gradient theme
- Framer Motion animations & micro-interactions
- Toast notifications
- Loading skeletons & empty states
- Glassmorphism navbar with scroll effect
- Split-screen auth pages with testimonial panel
- Sticky order summary in cart/checkout
- Mobile bottom-nav for admin

---

## Installation & Execution

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (free tier works) — or use the built-in mock API

### Step 1 — Frontend (runs standalone with mock API)
```bash
git clone <your-repo-url>
cd noor-ecommerce
npm install
npm run dev
```
The app runs at `http://localhost:5173` with a fully functional mock API backed by localStorage.

### Step 2 — Backend (optional, for real database)
```bash
cd server
cp .env.example .env
# Edit .env:
#   MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/noor?retryWrites=true&w=majority
#   JWT_SECRET=your_secret_here
npm install
npm run seed     # seed sample data (run once)
npm run dev      # start API at http://localhost:5000
```

### Step 3 — Connect frontend to backend
Create a `.env` file in the project root:
```
VITE_API_URL=http://localhost:5000/api
```
Restart the frontend dev server. The app now uses the real Express + MongoDB backend.

---

## Bonus Features

| Feature | Status | Notes |
|---|---|---|
| **Stripe payment gateway** | Ready | Checkout UI is Stripe-ready; add `STRIPE_SECRET_KEY` in server `.env` and wire the payment intent |
| **Email notifications** | Implemented | Nodemailer sends order confirmations & password resets; configure SMTP in `.env` |
| **Cloudinary image storage** | Implemented | Multer + Cloudinary upload route at `/api/upload`; falls back to base64 without Cloudinary |
| **Role-based access control** | Implemented | `user` and `admin` roles with JWT-protected admin routes and UI guards |

---

## Screenshots

*(Add screenshots of all major modules here before submission — Home, Shop, Product Detail, Cart, Checkout, Order Tracking, Profile, Admin Dashboard, Admin Products, Admin Orders, Admin Reports, etc.)*

---

## Project Report

**Noor** is a full-stack e-commerce platform demonstrating advanced MERN stack development. The frontend is a modern React SPA with a clean, Gen-Z-inspired design featuring orange-to-cyan gradients, glassmorphism, and smooth Framer Motion animations. The backend is a production-grade Express API with MongoDB Atlas, JWT authentication, role-based access control, and comprehensive middleware for security, validation, and error handling.

Key technical achievements:
- **JWT authentication** with bcrypt password hashing and secure reset-token flow
- **RBAC** with `user` and `admin` roles enforced on both frontend (route guards) and backend (middleware)
- **RESTful API design** with pagination, filtering (category, price, availability), and sorting (price, rating, date, popularity)
- **Mongoose schemas** for User, Product (with embedded Reviews), Category, Order, Cart, and Wishlist — with text indexes for search
- **Centralized error handling** with consistent JSON response envelopes
- **Image upload** via Multer with Cloudinary integration (graceful fallback to base64)
- **Admin analytics** with Recharts visualizations (revenue trends, order status, category sales)
- **Responsive design** across all breakpoints with mobile-first approach

The project includes a built-in mock API layer so the entire UI is fully demonstrable without a database — ideal for demos and portfolio showcases.

---

## License

This project is built for the Axorvian Internship Program. © 2026.
