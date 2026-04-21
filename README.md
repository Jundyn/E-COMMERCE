# LUXE — MERN Ecommerce

A full-stack ecommerce application built with MongoDB, Express, React, and Node.js.

## 🚀 Features

- **Frontend**: React 18, React Router v6, Context API (Auth + Cart), responsive design
- **Backend**: Node.js, Express REST API, MongoDB/Mongoose
- **Auth**: JWT-based authentication with protected routes
- **Products**: Browse, filter by category/price/sort, search, pagination, reviews
- **Cart**: Persistent server-side cart with real-time updates
- **Orders**: Full checkout flow (Shipping → Payment → Review → Confirm)
- **Admin Panel**: Dashboard with stats, manage products/orders/users
- **Design**: Luxury editorial aesthetic — Cormorant Garamond + DM Sans

---

## 📁 Project Structure

```
mern-ecommerce/
├── backend/
│   ├── config/db.js          # MongoDB connection
│   ├── controllers/          # Route handlers
│   ├── middleware/           # Auth middleware
│   ├── models/               # Mongoose models (User, Product, Order, Cart)
│   ├── routes/               # Express routes
│   ├── server.js             # Entry point
│   ├── seed.js               # Database seeder
│   └── .env.example          # Environment variables template
└── frontend/
    ├── public/index.html
    └── src/
        ├── components/       # Navbar, Footer, ProductCard
        ├── context/          # AuthContext, CartContext
        ├── hooks/useApi.js   # API helper
        ├── pages/            # Home, Products, ProductDetail, Cart, Checkout, Orders, Profile, Admin
        └── App.js            # Router + providers
```

---

## ⚙️ Setup

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env and set your MONGO_URI and JWT_SECRET
npm run seed       # Seed database with sample data
npm run dev        # Start development server (port 5000)
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm start          # Start React app (port 3000)
```

The React app proxies API requests to `http://localhost:5000` automatically.

---

## 🔐 Demo Credentials (after seeding)

| Role  | Email               | Password   |
|-------|---------------------|------------|
| Admin | admin@shop.com      | admin123   |
| User  | john@example.com    | john123    |
| User  | jane@example.com    | jane123    |

---

## 🌐 API Endpoints

### Auth
| Method | Endpoint              | Access  |
|--------|-----------------------|---------|
| POST   | /api/auth/register    | Public  |
| POST   | /api/auth/login       | Public  |
| GET    | /api/auth/profile     | Private |
| PUT    | /api/auth/profile     | Private |

### Products
| Method | Endpoint                      | Access  |
|--------|-------------------------------|---------|
| GET    | /api/products                 | Public  |
| GET    | /api/products/featured        | Public  |
| GET    | /api/products/categories      | Public  |
| GET    | /api/products/:id             | Public  |
| POST   | /api/products                 | Admin   |
| PUT    | /api/products/:id             | Admin   |
| DELETE | /api/products/:id             | Admin   |
| POST   | /api/products/:id/reviews     | Private |

### Orders
| Method | Endpoint              | Access  |
|--------|-----------------------|---------|
| POST   | /api/orders           | Private |
| GET    | /api/orders/myorders  | Private |
| GET    | /api/orders/:id       | Private |
| PUT    | /api/orders/:id/pay   | Private |
| GET    | /api/orders           | Admin   |
| PUT    | /api/orders/:id/status| Admin   |

### Cart
| Method | Endpoint              | Access  |
|--------|-----------------------|---------|
| GET    | /api/cart             | Private |
| POST   | /api/cart             | Private |
| PUT    | /api/cart/:productId  | Private |
| DELETE | /api/cart/:productId  | Private |
| DELETE | /api/cart             | Private |

### Users (Admin)
| Method | Endpoint              | Access  |
|--------|-----------------------|---------|
| GET    | /api/users            | Admin   |
| GET    | /api/users/stats      | Admin   |
| PUT    | /api/users/:id        | Admin   |
| DELETE | /api/users/:id        | Admin   |

---

## 🚢 Deployment

### MongoDB Atlas
Replace `MONGO_URI` in `.env` with your Atlas connection string.

### Environment Variables
```
PORT=5000
MONGO_URI=mongodb+srv://...
JWT_SECRET=your_secret_here
NODE_ENV=production
```

### Production Build
```bash
cd frontend && npm run build
# Serve the build folder from your backend or a CDN
```
