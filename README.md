# EShop — Multi-Vendor E-Commerce SaaS

EShop is a full-stack **multi-vendor e-commerce platform** built as an **Nx monorepo** with independent backend microservices and separate buyer, seller, and admin frontends.

The platform supports product management, seller shops, authentication, shopping and checkout, Stripe payments, order processing, real-time buyer/seller communication, asynchronous event processing, product recommendations, media management, and administrative operations.

The project uses **Express-based microservices**, **Next.js frontends**, **MongoDB with Prisma**, **Redis**, **Kafka-compatible event streaming**, **WebSocket**, **Stripe**, **ImageKit**, and **TensorFlow.js**.

---

## Demo

[▶ Watch a demo](https://drive.google.com/file/d/109zv8f6qhpLZWVEu5l__q2hKUgF8OP5P/view?usp=sharing)

A walkthrough of the buyer, seller, and admin interfaces running together.

---

## Architecture

EShop follows a microservice-oriented architecture.

The frontend applications communicate with the backend through a central **API Gateway**, which routes requests to the appropriate service.

```text
                         ┌──────────────────────┐
                         │      Buyer UI        │
                         │      Next.js         │
                         └──────────┬───────────┘
                                    │
                         ┌──────────▼───────────┐
                         │      Seller UI       │
                         │      Next.js         │
                         └──────────┬───────────┘
                                    │
                         ┌──────────▼───────────┐
                         │       Admin UI       │
                         │       Next.js        │
                         └──────────┬───────────┘
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │     API Gateway      │
                         │       :8080          │
                         └──────────┬───────────┘
                                    │
             ┌──────────────────────┼────────────────────────┐
             │          │           │          │             │
             ▼          ▼           ▼          ▼             ▼
        ┌────────┐ ┌──────────┐ ┌────────┐ ┌────────┐ ┌────────┐
        │  Auth  │ │ Product  │ │ Order  │ │ Seller │ │ Admin  │
        │ :6001  │ │  :6002   │ │ :6004  │ │ :6007  │ │ :6005  │
        └────┬───┘ └────┬─────┘ └───┬────┘ └────┬───┘ └────────┘
             │           │           │            │
             └───────────┴───────────┴────────────┘
                              │
                              ▼
                       ┌─────────────┐
                       │   Prisma    │
                       │  MongoDB    │
                       └─────────────┘

      Supporting Services
      ─────────────────────────────────────────────

      Recommendation Service :6009
                │
                ▼
          TensorFlow.js

      Chatting Service :6006
                │
                ├── WebSocket
                ├── Redis Presence
                └── Kafka Events

      Kafka / Redpanda
                │
                ▼
        Asynchronous Events

      Redis
        ├── Payment Sessions
        └── Online Presence

      Stripe
        └── Payment Processing

      ImageKit
        └── Product Media
````

---

## Monorepo Structure

```text
.
├── apps/
│   ├── admin-service/
│   ├── admin-ui/
│   ├── api-gateway/
│   ├── auth-service/
│   ├── chatting-service/
│   ├── kafka-service/
│   ├── logger-service/
│   ├── order-service/
│   ├── product-service/
│   ├── recommendation-service/
│   ├── seller-service/
│   ├── seller-ui/
│   └── user-ui/
│
├── packages/
│   └── shared packages and utilities
│
├── prisma/
│   └── Prisma schema and database configuration
│
├── generated/
│   └── generated Prisma client
│
├── nx.json
├── package.json
├── tsconfig.base.json
└── ...
```

### Applications and Services

| Application              | Purpose                                                            |
| ------------------------ | ------------------------------------------------------------------ |
| `user-ui`                | Buyer-facing storefront                                            |
| `seller-ui`              | Seller dashboard                                                   |
| `admin-ui`               | Administrative dashboard                                           |
| `api-gateway`            | Central HTTP entry point and service routing                       |
| `auth-service`           | User, seller, and admin authentication                             |
| `product-service`        | Products, categories, discounts, events, shops, and product search |
| `order-service`          | Payments, checkout, orders, coupons, and order status              |
| `seller-service`         | Seller-related operations                                          |
| `admin-service`          | Administrative operations                                          |
| `chatting-service`       | Real-time buyer/seller communication                               |
| `kafka-service`          | Kafka event processing                                             |
| `logger-service`         | Logging functionality                                              |
| `recommendation-service` | TensorFlow.js product recommendations                              |

---

# Technology Stack

| Area                     | Technology                         |
| ------------------------ | ---------------------------------- |
| Monorepo                 | Nx                                 |
| Package Manager          | npm                                |
| Backend                  | Express.js                         |
| Frontend                 | Next.js 16                         |
| UI Runtime               | React 19                           |
| Database                 | MongoDB                            |
| Database Access          | Prisma                             |
| Authentication           | JWT + HTTP cookies                 |
| Password Hashing         | bcryptjs                           |
| Temporary State          | Redis / Upstash Redis              |
| Event Streaming          | Kafka-compatible broker / Redpanda |
| Kafka Client             | KafkaJS                            |
| Real-Time Communication  | WebSocket                          |
| Recommendations          | TensorFlow.js                      |
| Payments                 | Stripe                             |
| Media Storage & Delivery | ImageKit                           |
| Email                    | Nodemailer                         |
| API Documentation        | Swagger                            |
| Forms                    | React Hook Form + Zod              |
| State Management         | Zustand / Jotai                    |
| Styling                  | Tailwind CSS / styled-components   |
| Runtime                  | Node.js 20+                        |

---

# Backend Services

## API Gateway

The API Gateway runs on:

```text
http://localhost:8080
```

It acts as the main HTTP entry point for the frontend applications.

The gateway forwards requests to the appropriate backend service.

```text
Frontend
   │
   ▼
API Gateway :8080
   │
   ├── /          → Auth Service
   ├── /product   → Product Service
   ├── /order     → Order Service
   ├── /admin     → Admin Service
   ├── /chatting  → Chatting Service
   ├── /seller    → Seller Service
   └── /recommendation → Recommendation Service
```

The gateway keeps frontend clients from needing to know the internal port of every backend service.

---

# Authentication

Authentication is handled by the **Auth Service**.

The application uses:

* JWT access tokens
* JWT refresh tokens
* HTTP cookies
* bcrypt password hashing
* authentication middleware
* role-based request handling

The main authentication flow is:

```text
Registration
    │
    ▼
OTP Verification
    │
    ▼
Password Hashing
    │
    ▼
User Creation
```

Login:

```text
Login
  │
  ▼
Find User
  │
  ▼
bcrypt.compare()
  │
  ▼
Create JWTs
  │
  ├── Access Token
  └── Refresh Token
  │
  ▼
HTTP Cookies
```

Protected requests use the access token.

When the access token expires, the frontend can call the refresh-token endpoint to obtain a new access token and retry the original request.

The authentication middleware also determines whether the authenticated account is a:

* User
* Seller
* Admin

and attaches the corresponding account information to the request.

---

# Product Service

The Product Service manages the product catalog and seller products.

Responsibilities include:

* Product creation
* Product deletion
* Product restoration
* Product retrieval
* Product search
* Product filtering
* Categories
* Discount codes
* Events
* Shop products
* Product images
* Shop discovery

Example product creation flow:

```text
Seller UI
    │
    ▼
API Gateway
    │
    ▼
Product Service
    │
    ▼
Authentication Middleware
    │
    ▼
req.seller
    │
    ▼
Find Seller's Shop
    │
    ▼
Prisma
    │
    ▼
MongoDB
```

The relationship between the main entities is:

```text
Seller
   │
   ▼
Shop
   │
   ▼
Products
```

---

# Database

EShop uses **MongoDB** as its primary persistent database.

**Prisma** is used as the application's database access layer.

```text
Application
     │
     ▼
Prisma Client
     │
     ▼
MongoDB
```

MongoDB stores persistent application data such as:

* Users
* Sellers
* Shops
* Products
* Orders
* Order items
* Product images
* User analytics
* Recommendations
* Other application records

---

# Order and Payment Architecture

Payments are handled by the Order Service and Stripe.

A payment session is intentionally separate from the final order.

The checkout flow is:

```text
Buyer
  │
  ▼
Create Payment Session
  │
  ▼
Store Temporary Session in Redis
  │
  ▼
Stripe Payment
  │
  ▼
Stripe Webhook
  │
  ▼
payment_intent.succeeded
  │
  ▼
Retrieve Payment Session
  │
  ▼
Create Order(s)
  │
  ├── Create Order Items
  ├── Update Product Stock
  ├── Update Total Sales
  ├── Analytics
  └── Notifications / Email
  │
  ▼
Delete Temporary Redis Session
```

This means an order is created after Stripe confirms successful payment through the webhook flow.

### Stripe

Stripe is responsible for payment processing.

The application also uses Stripe Connect-related seller payment information for marketplace payments.

---

# Redis

Redis is used for temporary and fast-changing application state.

In the current architecture, Redis is used for areas including:

### Payment Sessions

Checkout information is temporarily stored in Redis before payment confirmation.

Example:

```text
payment-session:<sessionId>
```

These sessions have a limited lifetime.

### Online Presence

The real-time chat system also uses Redis to represent online user/seller presence.

Example keys include:

```text
online:user:<userId>
online:seller:<sellerId>
```

Presence records use expiration times so stale presence information does not remain indefinitely.

---

# Real-Time Communication

The Chatting Service uses **WebSocket** for real-time buyer/seller communication.

The service maintains active WebSocket connections and associates them with logical user or seller IDs.

Conceptually:

```text
User ID
   │
   ▼
WebSocket Connection
```

A private message follows this pattern:

```text
Client A
   │
   ▼
WebSocket Server
   │
   ▼
Find Receiver Socket
   │
   ▼
Client B
```

The WebSocket server can therefore deliver messages immediately to an active recipient.

The system also publishes chat events through Kafka for asynchronous processing.

---

# Kafka / Redpanda

Kafka-compatible event streaming is used for asynchronous communication.

The application uses **KafkaJS** as the Kafka client.

A local development environment can use **Redpanda** as the Kafka-compatible broker.

The general event flow is:

```text
Application
    │
    ▼
Kafka Producer
    │
    ▼
Kafka / Redpanda
    │
    ▼
Consumer
    │
    ▼
Asynchronous Processing
```

For example, the chat system can immediately deliver a message through WebSocket while also publishing a `chat.new_message` event.

This separates immediate real-time delivery from asynchronous downstream processing.

---

# Recommendation Service

The Recommendation Service runs independently from the main Product Service.

It uses **TensorFlow.js** to generate product recommendations from user activity.

The service considers user interactions such as:

| User Activity | Interaction Weight |
| ------------- | -----------------: |
| Product View  |                0.1 |
| Wishlist      |                0.5 |
| Add to Cart   |                0.7 |
| Purchase      |                1.0 |

These values represent different interaction strengths used during model training.

The recommendation flow is:

```text
Request Recommendations
        │
        ▼
Authentication
        │
        ▼
Load User Analytics
        │
        ▼
Enough Activity?
      /     \
    No       Yes
    │          │
    ▼          ▼
Fallback    TensorFlow.js
Products       │
               ▼
             Train
               │
               ▼
            Predict
               │
               ▼
          Score Products
               │
               ▼
            Sort Scores
               │
               ▼
             Top 10
               │
               ▼
       Save Recommendation IDs
               │
               ▼
             Return
```

The system also uses fallback recommendations when insufficient user activity is available.

Recommendations may be reused for a period of time rather than retraining the model for every request.

---

# Media Management

Product images are managed through **ImageKit**.

The application does not need to store the complete image binary inside MongoDB.

Instead:

```text
Seller UI
   │
   ▼
Product Service
   │
   ▼
ImageKit
   │
   ├── Image URL
   └── File ID
        │
        ▼
     MongoDB
```

MongoDB stores the image reference, while ImageKit stores and delivers the actual media.

This separates structured application data from large media assets.

---

# Frontend Applications

EShop contains three separate Next.js applications.

## Buyer UI

```text
apps/user-ui
```

The buyer storefront provides functionality such as:

* Product browsing
* Product search
* Filtering
* Product details
* Cart and checkout
* Orders
* Recommendations
* Seller communication
* User account functionality

---

## Seller UI

```text
apps/seller-ui
```

The seller dashboard provides functionality such as:

* Seller authentication
* Shop management
* Product management
* Product image uploads
* Orders
* Order status updates
* Buyer communication
* Seller-related analytics

---

## Admin UI

```text
apps/admin-ui
```

The admin application provides administrative functionality such as:

* Admin authentication
* User management
* Seller management
* Order oversight
* Platform administration
* Administrative analytics and operations

---

# Frontend API Communication

The frontend applications use Axios to communicate with the backend.

The basic architecture is:

```text
Buyer UI
Seller UI
Admin UI
     │
     ▼
   Axios
     │
     ▼
API Gateway :8080
     │
     ▼
Backend Services
```

The Axios configuration uses credentials so authentication cookies can be sent with requests.

The frontend also contains response-interceptor logic for authentication recovery.

When a protected request receives a `401` response:

```text
Protected Request
      │
      ▼
     401
      │
      ▼
Refresh Access Token
      │
      ▼
Retry Original Request
```

Multiple failed requests can be queued while one refresh operation is in progress, preventing every request from independently attempting to refresh the token.

---

# Service Ports

The main backend services use the following ports:

| Service                | Port |
| ---------------------- | ---: |
| API Gateway            | 8080 |
| Auth Service           | 6001 |
| Product Service        | 6002 |
| Order Service          | 6004 |
| Admin Service          | 6005 |
| Chatting Service       | 6006 |
| Seller Service         | 6007 |
| Recommendation Service | 6009 |

Frontend development ports may be assigned by their respective Next.js configurations.

---

# Prerequisites

Before running the project locally, install:

* Node.js 20+
* npm
* MongoDB
* Redis / Upstash Redis
* Kafka-compatible broker such as Redpanda
* Stripe account
* ImageKit account
* Gmail SMTP credentials if email functionality is enabled

---

# Installation

Clone the repository:

```bash
git clone <repository-url>
cd eshop
```

Install dependencies with **npm**:

```bash
npm install
```

The project uses npm rather than pnpm.

---

# Environment Variables

Environment variables are required for the services and frontend applications.

Typical backend configuration includes:

```env
DATABASE_URL="mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<database>"

REDIS_DATABASE_URL="https://<your-upstash-url>"
REDIS_PASSWORD="<your-upstash-password>"

SMTP_USER="your@gmail.com"
SMTP_PASS="<app-password>"
SMTP_PORT=465
SMTP_SERVICE=gmail
SMTP_HOST=smtp.gmail.com

JWT_SECRET="<secret>"
ACCESS_TOKEN_SECRET="<access-secret>"
REFRESH_TOKEN_SECRET="<refresh-secret>"

STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

IMAGE_PUBLIC_KEY="public_..."
IMAGE_SECRET_KEY="private_..."

KAFKA_API_KEY="<kafka-user>"
KAFKA_API_SECRET="<kafka-secret>"
```

Frontend applications require their corresponding public environment variables, including the API Gateway URL and WebSocket URL.

Do not commit real credentials or secrets to the repository.

---

# Development

The root `package.json` provides development commands for the Nx workspace.

Run the default development target:

```bash
npm run dev
```

Run the frontend applications using their configured scripts:

```bash
npm run user-ui
npm run seller-ui
npm run admin-ui
```

To run multiple Nx projects together, use the appropriate Nx command configured for the workspace.

For example:

```bash
npx nx run-many --target=serve --all
```

> Running every application and service simultaneously requires all required infrastructure services and environment variables to be available.

---

# Nx Commands

Build an individual application:

```bash
npx nx build auth-service
```

Build another application:

```bash
npx nx build user-ui
```

Run an individual project:

```bash
npx nx serve auth-service
```

Run multiple projects:

```bash
npx nx run-many --target=serve --all
```

---

# API Documentation

Swagger documentation is available for services that expose Swagger configuration.

Generate the Auth Service documentation:

```bash
npm run auth-docs
```

Generate the Product Service documentation:

```bash
npm run product-docs
```

Swagger UI is served by the corresponding service when it is running.

---

# Major Application Flows

## 1. Authentication

```text
Frontend
   ↓
API Gateway
   ↓
Auth Service
   ↓
loginUser()
   ↓
Prisma
   ↓
MongoDB
   ↓
bcrypt.compare()
   ↓
JWT
   ↓
HTTP Cookies
```

---

## 2. Seller Product Creation

```text
Seller UI
   ↓
API Gateway
   ↓
Product Service
   ↓
isAuthenticated
   ↓
req.seller
   ↓
Find Shop
   ↓
prisma.products.create()
   ↓
MongoDB
```

---

## 3. Checkout and Order Creation

```text
Buyer
   ↓
Order Service
   ↓
createPaymentSession()
   ↓
Redis
   ↓
Stripe
   ↓
Stripe Webhook
   ↓
createOrder()
   ↓
Redis Session
   ↓
MongoDB
```

---

## 4. Real-Time Chat

```text
Buyer
   ↓
WebSocket
   ↓
Chatting Service
   ↓
Receiver Socket
   ↓
Seller
```

At the same time, a chat event can be published to Kafka for asynchronous processing.

---

## 5. Product Recommendations

```text
Buyer
   ↓
Recommendation Service
   ↓
User Analytics
   ↓
TensorFlow.js
   ↓
Prediction Scores
   ↓
Sort
   ↓
Top 10 Products
```

---

# Design Principles

The project separates responsibilities between services and infrastructure components.

### Persistent application data

```text
MongoDB + Prisma
```

### Temporary / fast-changing state

```text
Redis
```

### Asynchronous events

```text
Kafka / Redpanda
```

### Real-time communication

```text
WebSocket
```

### Payment processing

```text
Stripe
```

### Media storage and delivery

```text
ImageKit
```

### Machine-learning recommendations

```text
TensorFlow.js
```

### External HTTP entry point

```text
API Gateway
```

This separation allows each component to focus on a specific responsibility.

---

# Project Architecture at a Glance

```text
                         ┌──────────────────┐
                         │   Buyer UI       │
                         └────────┬─────────┘
                                  │
                         ┌────────▼─────────┐
                         │   Seller UI      │
                         └────────┬─────────┘
                                  │
                         ┌────────▼─────────┐
                         │    Admin UI      │
                         └────────┬─────────┘
                                  │
                                  ▼
                         ┌──────────────────┐
                         │  API Gateway     │
                         │      :8080       │
                         └────────┬─────────┘
                                  │
          ┌───────────────────────┼────────────────────────┐
          │           │           │           │            │
          ▼           ▼           ▼           ▼            ▼
       Auth       Product       Order       Seller       Admin
      :6001        :6002        :6004        :6007       :6005
          │           │           │           │            │
          └───────────┴───────────┴───────────┴────────────┘
                                  │
                                  ▼
                         ┌──────────────────┐
                         │     Prisma       │
                         └────────┬─────────┘
                                  │
                                  ▼
                             MongoDB

      ┌────────────────────────────────────────────────────┐
      │                  Supporting Systems                 │
      │                                                    │
      │ Redis       → payment sessions / presence          │
      │ Kafka       → asynchronous events                  │
      │ WebSocket   → real-time chat                      │
      │ TensorFlow  → product recommendations             │
      │ Stripe      → payment processing                  │
      │ ImageKit    → product media                       │
      └────────────────────────────────────────────────────┘
```

## Author

Rekhta