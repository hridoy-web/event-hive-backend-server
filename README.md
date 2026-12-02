<div align="center">

# 🎟️ EventHive API Server

A scalable, concurrency-safe event and ticket booking RESTful backend built with **Express 5**, **TypeScript (Strict Mode)**, and native **PostgreSQL (`pg.Pool`)**.

![Node.js](https://img.shields.io/badge/Node.js-22%2B_LTS-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5.x-000000?style=for-the-badge&logo=express&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict_Mode-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-NeonDB-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-Validation-3E67B1?style=for-the-badge&logo=zod&logoColor=white)

</div>

---

## 🚀 Live Deployment & Submission Links

| Resource | Public URL | Status |
| :--- | :--- | :--- |
| **API Base URL** | `https://event-hive-backend-server.onrender.com/api/v1` | Live |
| **Server Root** | `https://event-hive-backend-server.onrender.com/` | `200 OK` |
| **Database Health** | `https://event-hive-backend-server.onrender.com/health` | `200 OK` |
| **Interview Video** | [Watch Technical Presentation](YOUR_PUBLIC_VIDEO_LINK) | Public |

---

## 🏗️ Architecture, Reusability & Maintainability

- **Modular Layered Separation (`Route → Controller → Service → Repository`):** HTTP request handling, business rules, and raw SQL queries live in isolated layers. Each feature (`auth`, `event`, `booking`) is self-contained, preventing merge conflicts and simplifying debugging.
- **Centralized Reusable Primitives:** Shared parameter validation (`idParamSchema`), operational error classes (`ApiError`), standardized response wrappers (`sendResponse`), and guards (`authenticate`, `authorize`, `validate`) eliminate code duplication across all endpoints.
- **Concurrency-Safe Atomic Transactions:** Ticket reservations, cancellations, and seat capacity adjustments run inside `BEGIN ... SELECT ... FOR UPDATE ... COMMIT` blocks to prevent race conditions and overselling.
- **Hardened Security & Strict Type Safety:** End-to-end TypeScript strict mode, 100% parameterized SQL queries (`$1, $2`), `bcrypt` password hashing, and `z.strictObject()` boundary schemas protect against SQL injection and mass assignment.

---

## 📂 Project Structure

```text
├── docs/
│   └── images/                          # Verified API test screenshots
├── src/
│   ├── config/                          # Database pool & environment validation
│   │   ├── db.ts                        # PostgreSQL connection pool setup
│   │   └── env.ts                       # Typed environment variable loader
│   ├── constants/                     # Application-wide constants
│   │   └── httpStatus.ts                # Standardized HTTP status codes
│   ├── middlewares/                     # Express request pipeline middlewares
│   │   ├── auth.middleware.ts           # JWT verification & RBAC guards
│   │   ├── error.middleware.ts          # Global error & PostgreSQL code handler
│   │   ├── notFound.middleware.ts       # Unmatched route 404 fallback
│   │   └── validate.middleware.ts       # Zod body, query & params validator
│   ├── modules/                         # Domain-driven feature modules
│   │   ├── auth/                        # Authentication & user registration
│   │   │   ├── auth.controller.ts       # Signup & login HTTP handlers
│   │   │   ├── auth.repository.ts       # Parameterized user SQL queries
│   │   │   ├── auth.route.ts            # Auth endpoint definitions
│   │   │   ├── auth.service.ts          # Password hashing & JWT token logic
│   │   │   ├── auth.types.ts            # Auth TypeScript interfaces & DTOs
│   │   │   └── auth.validation.ts       # Signup & login Zod schemas
│   │   ├── booking/                     # Ticket reservation & cancellation
│   │   │   ├── booking.controller.ts    # Booking HTTP request handlers
│   │   │   ├── booking.repository.ts    # Transactional booking & seat queries
│   │   │   ├── booking.route.ts         # Protected booking routes
│   │   │   ├── booking.service.ts       # Atomic seat locking & price logic
│   │   │   ├── booking.types.ts         # Booking TypeScript interfaces
│   │   │   └── booking.validation.ts    # Booking payload Zod schema
│   │   └── event/                       # Event management & search
│   │       ├── event.controller.ts      # Event CRUD HTTP handlers
│   │       ├── event.repository.ts      # Event SQL, JOIN & dynamic update queries
│   │       ├── event.route.ts           # Public & organizer event routes
│   │       ├── event.service.ts         # Ownership checks & seat recalculation
│   │       ├── event.types.ts           # Event TypeScript interfaces
│   │       └── event.validation.ts      # Event create, update & search schemas
│   ├── routes/                          # Central API router
│   │   └── index.ts                     # Mounts all /api/v1 module routes
│   ├── types/                           # Global TypeScript declarations
│   │   └── express.d.ts                 # Extends Express Request with req.user
│   ├── utils/                           # Stateless helper utilities
│   │   ├── ApiError.ts                  # Custom HTTP operational error class
│   │   ├── jwt.ts                       # JWT signing & payload verification
│   │   └── sendResponse.ts              # Unified JSON response formatter
│   ├── validations/                     # Shared validation schemas
│   │   └── common.validation.ts         # Positive PostgreSQL integer ID validator
│   ├── app.ts                           # Express app & middleware registration
│   └── server.ts                        # Server startup & graceful shutdown
├── .env.example                         # Environment variable template
├── .gitignore                         # Ignored files & local secrets
├── package.json                         # Dependencies & npm/pnpm scripts
├── pnpm-lock.yaml                       # Deterministic dependency lockfile
├── pnpm-workspace.yaml                  # pnpm workspace configuration
├── schema.sql                           # PostgreSQL DDL, indexes & triggers
└── tsconfig.json                        # Strict TypeScript compiler options
```

---

## 🗄️ Database Schema & Integrity

The complete DDL, composite indexes, and `set_updated_at()` triggers are defined in [`schema.sql`](./schema.sql).

| Table | Key Columns & Constraints | Integrity & Business Rules |
| :--- | :--- | :--- |
| **users** | `id` (PK), `name`, `email` (`UNIQUE`), `password`, `role` (`attendee` \| `organizer`), `created_at`, `updated_at` | Passwords hashed with `bcrypt` and excluded from all API responses |
| **events** | `id` (PK), `title`, `description`, `category`, `date`, `location`, `total_seats` (`> 0`), `available_seats` (`0..total_seats`), `price` (`NUMERIC(10,2) >= 0`), `organizer_id` (FK), `created_at`, `updated_at` | `available_seats` defaults to `total_seats` on creation and recalculates dynamically on capacity updates |
| **bookings** | `id` (PK), `event_id` (FK), `attendee_id` (FK), `tickets_booked` (`> 0`), `total_price` (`NUMERIC(12,2) >= 0`), `status` (`confirmed` \| `cancelled`), `created_at`, `updated_at` | Events with `confirmed` bookings cannot be deleted; deleting an event cascades remaining `cancelled` bookings |

---

## ⚙️ Local Setup & Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/hridoy-web/event-hive-backend-server.git
   cd event-hive-backend-server
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Configure environment variables**
   Copy `.env.example` to `.env` and set your PostgreSQL and JWT credentials:
   ```bash
   cp .env.example .env
   ```
   ```env
   PORT=5000
   NODE_ENV=development
   DATABASE_URL=postgresql://user:password@host/dbname?sslmode=verify-full
   JWT_SECRET=your_super_secret_jwt_key
   JWT_EXPIRES_IN=7d
   ```

4. **Initialize database tables**
   Execute [`schema.sql`](./schema.sql) in your PostgreSQL instance (NeonDB SQL Editor or `psql`).

5. **Run typecheck & start development server**
   ```bash
   pnpm run typecheck
   pnpm dev
   ```

---

## 📡 API Reference & Verified Responses

All endpoints are prefixed with `/api/v1` and follow strict `snake_case` JSON contracts. Protected routes accept both `Authorization: Bearer <JWT_TOKEN>` and `Authorization: <JWT_TOKEN>`.

### 1. Authentication Module (`/api/v1/auth`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/signup` | Public | Register a new `attendee` (default) or `organizer` account (`201 Created`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user credentials and return a signed JWT token (`200 OK`) |

**Verified Response — User Registration (`201 Created`)**

![User Signup Response](./docs/images/user-signUp.png)

**Verified Response — User Login (`200 OK`)**

![User Login Response](./docs/images/user-login.png)

<details>
<summary><strong>Sample Request & Response Payloads (Auth)</strong></summary>

**`POST /api/v1/auth/signup` — Request Body**
```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

**`POST /api/v1/auth/signup` — Response (`201 Created`)**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

**`POST /api/v1/auth/login` — Request Body**
```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

**`POST /api/v1/auth/login` — Response (`200 OK`)**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

</details>

---

### 2. Events Module (`/api/v1/events`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/events` | `organizer` | Create an event with `organizer_id` extracted from JWT (`201 Created`) |
| `GET` | `/api/v1/events` | Public | List all events newest-first; supports `?search=` (`ILIKE` on title/description) |
| `GET` | `/api/v1/events/:id` | Public | Get single event details including nested `organizer` object (`200 OK`) |
| `PATCH` | `/api/v1/events/:id` | Owner `organizer` | Partially update event fields and recalculate `available_seats` (`200 OK`) |
| `DELETE` | `/api/v1/events/:id` | Owner `organizer` | Delete event if zero `confirmed` bookings exist (`200 OK`, `data: null`) |

**Verified Response — Create Event (`201 Created`)**

![Create Event Response](./docs/images/create-event.png)

<details>
<summary><strong>Sample Request & Response Payloads (Events)</strong></summary>

**`POST /api/v1/events` — Request Body**
```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

**`POST /api/v1/events` — Response (`201 Created`)**
```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**`PATCH /api/v1/events/:id` — Request Body**
```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

</details>

---

### 3. Bookings Module (`/api/v1/bookings`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/bookings` | Authenticated | Atomically reserve tickets, compute `total_price`, and decrement seats (`201 Created`) |
| `GET` | `/api/v1/bookings` | Authenticated | Retrieve current user's booking history with nested `event` details (`200 OK`) |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Booking Owner | Cancel a confirmed booking before event start and restore available seats (`200 OK`) |

**Verified Response — Book Event Tickets (`201 Created`)**

![Tickets Booked Response](./docs/images/Tickets-Booked.png)

<details>
<summary><strong>Sample Request & Response Payloads (Bookings)</strong></summary>

**`POST /api/v1/bookings` — Request Body**
```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

**`POST /api/v1/bookings` — Response (`201 Created`)**
```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

**`GET /api/v1/bookings` — Response (`200 OK`)**
```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

</details>

---

## Standardized Response Format

**Success Response**
```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

**Error Response**
```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    { "field": "tickets_booked", "message": "Must be at least 1" }
  ]
}
```