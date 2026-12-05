# ShopSphere — Full-Stack E-Commerce Platform (Capstone Project 03)

A complete full-stack **E-Commerce Platform** built with the MERN stack (**MongoDB**, **Express.js**, **React.js**, **Node.js**) and **Tailwind CSS**. Customers can discover products, filter and sort the catalogue, manage persistent carts and wishlists, check out with saved delivery addresses, complete a simulated mock payment flow, and track order fulfilment status in real time. Store administrators manage categories, product inventory, stock levels, and customer orders through a role-protected Admin Console.

---

## Tech Stack

* **Frontend**: React 19 (Vite 6), React Router v7, Tailwind CSS v4, Axios, Lucide React, React Hot Toast
* **Backend**: Node.js, Express 5 (ES Modules), Helmet, CORS
* **Database**: MongoDB Atlas + Mongoose ODM
* **Authentication & Security**: JWT (`jsonwebtoken`), `bcryptjs` password hashing, role-based backend middleware (`protect`, `authorize('admin')`), centralized error handling

---

## Core Features

### Customer & Public Storefront
* **Home & Product Discovery**: Curated category cards, top-rated products, discounted deals, and debounced search.
* **Catalogue Filtering & Sorting**: Filter by category, brand, min/max price, and stock availability; sort by newest, price low-to-high, price high-to-low, rating, or discount; server-driven pagination.
* **Product Details & Reviews**: Multi-image gallery, variant selector, stock status badges, shipping/warranty/return details, and verified customer reviews (1 review per user per product, automatic rating recalculation).
* **Persistent Cart & Wishlist**: Saved in MongoDB per user, live stock validation, quantity controls, and confirmation prompts before item removal.
* **Checkout & Mock Payment Simulation**: Saved delivery address selector + inline address creation, server-computed totals (subtotal, shipping, tax), atomic stock decrement, and a clearly labelled **Sandbox / Mock Payment Flow** (`MOCK_CARD`, `MOCK_UPI`, `COD`) with simulated success/failure handling.
* **Order History & Tracking**: Visual fulfilment progress stepper (`Placed → Confirmed → Shipped → Delivered` / `Cancelled`), status timeline, and customer cancellation before shipment with automatic stock restoration.
* **Account & Address Book**: Edit profile, change password, and manage multiple delivery addresses with default address selection.

### Admin Console (`/admin`, Role-Protected)
* **Analytics Dashboard**: Total revenue, order count, status breakdown, low-stock alerts (`< 10` units), and recent customer orders.
* **Product Management**: Searchable, filterable inventory table, create/edit product form with live thumbnail preview and dynamic variant builder, and delete with cart/wishlist cleanup.
* **Category Management**: Create, edit, and safely delete categories (blocks deletion if products are assigned).
* **Order Management**: Filter by order status, search by order number, and update fulfilment statuses (`Placed` → `Confirmed` → `Shipped` → `Delivered` / `Cancelled`).

---

## Folder Structure

```text
web_dev-3(Capstone)/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── .env.example
│   └── src/
│       ├── components/
│       │   ├── admin/          # AdminLayout
│       │   ├── cart/           # OrderSummaryBox
│       │   ├── common/         # Navbar, Footer, MainLayout, Loader, EmptyState, Pagination, ConfirmModal, ProtectedRoute, AdminRoute
│       │   ├── customer/       # AddressForm
│       │   ├── order/          # OrderStatusStepper
│       │   └── product/        # ProductCard
│       ├── context/            # AuthContext, CartContext, WishlistContext
│       ├── hooks/              # useDebounce
│       ├── pages/
│       │   ├── admin/          # AdminDashboardPage, AdminProductsPage, AdminProductFormPage, AdminCategoriesPage, AdminOrdersPage
│       │   ├── auth/           # LoginPage, RegisterPage, ForgotPasswordPage
│       │   ├── customer/       # CartPage, WishlistPage, CheckoutPage, MockPaymentPage, OrderConfirmationPage, MyOrdersPage, OrderDetailPage, ProfilePage
│       │   └── public/         # HomePage, ProductListPage, ProductDetailPage, NotFoundPage
│       ├── services/           # api.js, authService, productService, cartService, wishlistService, addressService, orderService, adminService
│       └── utils/              # format.js
├── server/
│   ├── config/                 # db.js
│   ├── controllers/            # auth, address, category, product, cart, wishlist, order, review, admin
│   ├── middleware/             # authMiddleware.js, errorMiddleware.js
│   ├── models/                 # User, Address, Category, Product, Cart, Wishlist, Order, Review
│   ├── routes/                 # Express routers mounted under /api/*
│   ├── utils/                  # AppError.js, apiHelpers.js, generateToken.js, seed.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── README.md
```

---

## Environment Variables

Create `.env` files locally (never commit actual `.env` files or secrets):

### `server/.env` (see `server/.env.example`)
* `PORT` — Backend server port (default `5000`)
* `MONGO_URI` (or `MONGODB`) — MongoDB connection string
* `JWT_SECRET` — Secret key for signing JWT tokens
* `JWT_EXPIRES_IN` (or `JWT_EXPIRE`) — Token expiry (e.g., `7d`)
* `CLIENT_URL` — Frontend origin for CORS (default `http://localhost:5173`)

### `client/.env` (see `client/.env.example`)
* `VITE_API_URL` — Backend API base URL (default `http://localhost:5000/api`)

---

## Local Setup & Run Guide

### 1. Install Dependencies
```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 2. Seed Database (Initializes Demo Users, Categories & DummyJSON Catalog)
```bash
cd server
npm run seed
```
This script fetches product data from `https://dummyjson.com/products?limit=0`, normalizes categories and variants, and stores everything permanently in MongoDB along with demo users, addresses, reviews, and sample orders.

### 3. Run Development Servers
```bash
# Terminal 1 — Backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd client
npm run dev
```

### 4. Build Frontend for Production
```bash
cd client
npm run build
```

---

## Demo Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@shop.com` | `Admin@123` |
| **Customer** | `customer@shop.com` | `Customer@123` |
| **Customer 2** | `alex@shop.com` | `Customer@123` |

*(Quick-fill buttons for Customer and Admin demo accounts are also available on the `/login` page.)*

---

## Database Schema Overview

1. **`User`**: `name`, `email` (unique), `passwordHash` (`select: false`), `role` (`customer` | `admin`), `phone`, `avatar`
2. **`Address`**: `userId` (`ref: User`), `fullName`, `phone`, `street`, `city`, `state`, `postalCode`, `country`, `isDefault`
3. **`Category`**: `name` (unique), `slug` (unique), `description`, `image`
4. **`Product`**: `title`, `description`, `price`, `discountPercentage`, `brand`, `sku` (unique), `categoryId` (`ref: Category`), `stock`, `thumbnail`, `images[]`, `variants[]`, `rating`, `reviewCount`, `tags[]`, `warrantyInformation`, `shippingInformation`, `returnPolicy`, `minimumOrderQuantity`, `status` (`active` | `inactive`)
5. **`Cart`**: `userId` (`ref: User`, unique), `items[]` (`productId`, `selectedVariant`, `quantity`)
6. **`Wishlist`**: `userId` (`ref: User`, unique), `productIds[]` (`ref: Product`)
7. **`Order`**: `orderNumber` (unique), `userId` (`ref: User`), `addressSnapshot`, `itemsSnapshot[]`, `totals` (`subtotal`, `shipping`, `tax`, `grandTotal`), `paymentMethod`, `paymentStatus`, `transactionId`, `orderStatus`, `statusHistory[]`
8. **`Review`**: `userId` (`ref: User`), `productId` (`ref: Product`), `rating`, `comment` (unique compound index `{ userId, productId }`)

---

## REST API Endpoints

### Auth & Profile
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new customer account |
| `POST` | `/api/auth/login` | Public | Authenticate user and issue JWT |
| `POST` | `/api/auth/logout` | Auth | Logout acknowledgement |
| `GET` | `/api/auth/me` | Auth | Get logged-in user profile |
| `PATCH` | `/api/users/profile` | Auth | Update name, phone, avatar |
| `PATCH` | `/api/users/change-password` | Auth | Verify current password and set new password |

### Addresses
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/addresses` | Auth | List user's saved addresses |
| `POST` | `/api/addresses` | Auth | Create a new delivery address |
| `PUT` | `/api/addresses/:id` | Owner/Admin | Update saved address |
| `PATCH` | `/api/addresses/:id/default` | Owner/Admin | Set default delivery address |
| `DELETE` | `/api/addresses/:id` | Owner/Admin | Delete address |

### Categories, Products & Reviews
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/categories` | Public | List categories with active product counts |
| `POST` | `/api/categories` | Admin | Create category |
| `PUT` | `/api/categories/:id` | Admin | Update category |
| `DELETE` | `/api/categories/:id` | Admin | Delete category (if empty) |
| `GET` | `/api/products` | Public | Search, filter, sort, and paginate active products |
| `GET` | `/api/products/:id` | Public | Get product details and reviews |
| `POST` | `/api/products` | Admin | Create product |
| `PUT` | `/api/products/:id` | Admin | Update product |
| `DELETE` | `/api/products/:id` | Admin | Delete product & clean up cart/wishlist references |
| `GET` | `/api/products/:productId/reviews` | Public | List reviews for product |
| `POST` | `/api/products/:productId/reviews` | Auth | Submit customer review & recalculate rating |
| `DELETE` | `/api/reviews/:id` | Owner/Admin | Delete review & recalculate rating |

### Cart, Wishlist & Orders
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/cart` | Auth | Fetch persisted cart & calculated totals |
| `POST` | `/api/cart/items` | Auth | Add item to cart (validates stock) |
| `PATCH` | `/api/cart/items/:itemId` | Auth | Update cart item quantity |
| `DELETE` | `/api/cart/items/:itemId` | Auth | Remove item from cart |
| `DELETE` | `/api/cart` | Auth | Clear cart |
| `GET` | `/api/wishlist` | Auth | Fetch saved wishlist products |
| `POST` | `/api/wishlist/toggle` | Auth | Toggle product in wishlist |
| `POST` | `/api/orders` | Auth | Validate stock, decrement inventory, create order |
| `POST` | `/api/orders/:id/pay` | Owner/Admin | Simulate mock payment success/failure or COD |
| `GET` | `/api/orders/my` | Auth | Fetch paginated customer order history |
| `GET` | `/api/orders/:id` | Owner/Admin | Get order detail & tracking timeline |
| `PATCH` | `/api/orders/:id/cancel` | Owner/Admin | Cancel eligible order & restore stock |

### Admin Management
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/dashboard` | Admin | Store revenue, status counts, low-stock alerts, recent orders |
| `GET` | `/api/admin/products` | Admin | List all products (`active` + `inactive`) |
| `GET` | `/api/admin/orders` | Admin | List and filter all customer orders |
| `PATCH` | `/api/admin/orders/:id/status` | Admin | Update order fulfilment status |
| `GET` | `/api/admin/users` | Admin | List registered users |

---

## End-to-End Capstone Workflow Walkthrough

1. Sign in as **Admin** (`admin@shop.com`) → visit `/admin` → add a category or product.
2. Sign out and register/sign in as **Customer** (`customer@shop.com`) → browse `/products`, search/filter, view product details, and add items to **Cart** & **Wishlist**.
3. Open `/cart` → proceed to `/checkout` → select/add delivery address → place order (backend validates & decrements stock).
4. Complete the simulated **Mock Payment** at `/payment/:orderId` → confirm receipt at `/order-confirmation/:orderId`.
5. Sign in as **Admin** → go to `/admin/orders` → update status (`Confirmed` → `Shipped` → `Delivered`).
6. Sign in as **Customer** → visit `/orders` and `/orders/:id` → verify live persisted tracking updates across page refreshes.
