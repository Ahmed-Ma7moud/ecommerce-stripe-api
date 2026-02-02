# E-Commerce Stripe API

A comprehensive NestJS-based e-commerce API with Stripe payment integration, featuring user authentication, product management, shopping carts, orders, and subscription billing.

## Features

- **User Management**: Registration and authentication with JWT
- **Product Management**: Create, read, update, and delete products (admin only)
- **Shopping Cart**: Add, update, and remove items from cart
- **Orders**: Create orders from cart items with automatic checkout session generation
- **Subscriptions**: Monthly and yearly delivery subscriptions with Stripe billing
- **Stripe Integration**:
  - Payment processing via checkout sessions
  - Customer management
  - Webhook handling for payment events
  - Subscription management with automatic renewal
- **Role-Based Access Control**: User and Admin roles with permission guards
- **Database**: PostgreSQL with Prisma ORM

## Tech Stack

- **Framework**: NestJS 11
- **Language**: TypeScript
- **Database**: PostgreSQL with Prisma
- **Authentication**: JWT with Passport
- **Payment**: Stripe API
- **Validation**: Class Validator & Class Transformer
- **Testing**: Postman

## Prerequisites

- Node.js 20+
- PostgreSQL 16+
- Stripe account with API keys
- Nest CLI globally installed (`npm install -g @nestjs/cli`)

## Installation

```bash
npm install
```

## Environment Setup

Create a `.env` file in the root directory:

```env
# Server
PORT=3000

# Database
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/ecommerce

# JWT
JWT_SECRET=your-secret-key-here

# Stripe
STRIPE_API_KEY=sk_test_your_stripe_key
WEBHOOK_SECRET=whsec_your_webhook_secret
Monthly_PRICE_ID=price_monthly_id
Yearly_PRICE_ID=price_yearly_id
```

## Database Setup

```bash
# Run migrations
npx prisma migrate deploy

# Generate Prisma client
npx prisma generate
```

## Running the Application

```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod
# visit http://localhost:3000
```

## Docker Deployment

````bash
# change the DATABASE_URL in .env for Docker
DATABASE_URL=postgresql://postgres:postgres@db:5432/ecommerce

```bash
# Build and run with Docker Compose
docker compose up --build
# visit http://localhost:3000

# This will start:
# - NestJS API on port 3000
# - PostgreSQL on port 5432
# - Stripe CLI for webhook forwarding
````

## Postman Collection
Link to Postman collection for testing the API: [E-Commerce Stripe API.postman_collection.json](https://documenter.getpostman.com/view/39265359/2sBXc7K4Yp)

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get JWT token

### Products

- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create product (admin only)
- `PATCH /api/products` - Update product (admin only)
- `DELETE /api/products/:id` - Delete product (admin only)

### Cart

- `GET /api/carts` - Get user's cart items
- `POST /api/carts/:productId` - Add item to cart
- `PATCH /api/carts/:productId` - Update item quantity
- `DELETE /api/carts/:productId` - Remove item from cart

### Orders

- `GET /api/orders` - Get user's orders
- `GET /api/orders/:id` - Get order details
- `POST /api/orders` - Create order from cart

### Subscriptions

- `GET /api/subscriptions` - Get user's active subscription
- `POST /api/subscriptions` - Create new subscription

### Stripe Webhooks

- `POST /api/stripe/webhook` - Stripe webhook endpoint (handles payment events)

## Project Structure

```
src/
├── auth/              # Authentication module (JWT, guards, strategies)
├── carts/             # Shopping cart functionality
├── orders/            # Order management
├── products/          # Product management
├── stripe/            # Stripe integration & webhooks
├── subscriptions/     # Subscription management
├── users/             # User decorators & types
├── prisma/            # Database service
└── app.module.ts      # Main application module
```

## Key Services

### AuthService

User registration and JWT-based authentication with bcrypt password hashing.

### ProductService

Product management with CRUD operations restricted to admin sellers.

### CartsService

Shopping cart operations including item management, quantity updates, and validation.

### OrdersService

Order creation from cart items, line item generation, delivery fee calculation, and Stripe checkout session management.

### StripeService

Core Stripe integration for customer management and checkout session creation.

### SubscriptionsService

Delivery subscription management with monthly/yearly billing options and Stripe integration.

### PrismaService

Database service using PostgreSQL with Prisma adapter for connection management.

## Webhook Events Handled

- `checkout.session.completed` - Activate orders/subscriptions after payment
- `checkout.session.expired` - Mark orders/subscriptions as failed
- `invoice.payment_succeeded` - Renew subscription upon successful invoice payment
- `invoice.payment_failed` - Deactivate subscription on payment failure

## Database Schema

The database includes tables for:

- Users (with roles and Stripe customer ID)
- Products (with seller relationship)
- Carts & Cart Items
- Orders & Order Items
- Payments
- Delivery Subscriptions

See `prisma/schema.prisma` for complete schema details.

## Error Handling

The API implements comprehensive error handling with appropriate HTTP status codes:

- `400` - Bad Request (validation errors, business logic violations)
- `401` - Unauthorized (missing/invalid JWT)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found (resource doesn't exist)
- `500` - Internal Server Error

## Security Features

- JWT token authentication with expiration
- Password hashing with bcrypt
- Role-based access control via guards
- Input validation using class-validator
- Stripe webhook signature verification
- CORS and security headers (via NestJS defaults)
