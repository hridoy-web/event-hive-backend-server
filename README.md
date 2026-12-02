<div align="center">

# 🎟️ EventHive API Server

**Scalable, Concurrency-Safe Event & Ticket Booking RESTful Backend**

![Node.js](https://img.shields.io/badge/Node.js-22%2B_LTS-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5.x-000000?style=for-the-badge&logo=express&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict_Mode-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-NeonDB-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-Validation-3E67B1?style=for-the-badge&logo=zod&logoColor=white)

A modular, production-grade backend platform built with **Express 5**, **TypeScript (Strict Mode)**, and native **PostgreSQL (`pg.Pool`)** for community event management, atomic seat-count inventory, and role-based ticket reservations.

</div>

---

## 🌐 Live Deployment

| Service | Endpoint URL | Status |
| :--- | :--- | :--- |
| 🚀 **API Base URL** | `https://your-app-name.onrender.com/api/v1` | Active |
| 🏠 **Server Root** | `https://your-app-name.onrender.com/` | `200 OK` |
| 💚 **Database Health** | `https://your-app-name.onrender.com/health` | `200 OK` |

---

## 🛡️ Key Engineering & Security Highlights

- 🏗️ **Domain-Driven Modular Architecture:** Strict separation of concerns across `Route -> Controller -> Service -> Repository -> Validation -> Types` for zero merge conflicts and high maintainability.
- 🔒 **Race-Condition-Free Seat Inventory:** Ticket bookings, cancellations, and capacity updates execute inside atomic PostgreSQL transactions (`BEGIN ... SELECT ... FOR UPDATE ... COMMIT`) to prevent overselling under concurrent traffic.
- 💉 **Zero-ORM Parameterized SQL:** 100% raw parameterized queries (`$1, $2`) via `pg.Pool` eliminate SQL injection while enforcing database-level `CHECK`, `UNIQUE`, `NOT NULL`, and `FOREIGN KEY` constraints.
- 🔑 **Hardened Auth & Boundary Validation:** Password hashing with `bcrypt`, stateless JWT supporting both `Authorization: Bearer <token>` and `Authorization: <token>`, Role-Based Access Control (`attendee` / `organizer`), and `z.strictObject()` mass-assignment protection.

---

## 📂 Project Architecture

```text
├── docs/                          # Project documentation & assets
│   └── images/                    # Verified API response screenshots
│       ├── create-event.png
│       ├── Tickets-Booked.png
│       ├── user-login.png
│       └── user-signUp.png
├── src/                           # Application source code
│   ├── config/                    # DB connection pool & env validation
│   │   ├── db.ts
│   │   └── env.ts
│   ├── constants/                 # Standardized HTTP status codes
│   │   └── httpStatus.ts
│   ├── middlewares/               # Auth, RBAC, validation & error guards
│   │   ├── auth.middleware.ts
│   │   ├── error.middleware.ts
│   │   ├── notFound.middleware.ts
│   │   └── validate.middleware.ts
│   ├── modules/                   # Feature-based domain modules
│   │   ├── auth/                  # User signup, login & JWT issuance
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.repository.ts
│   │   │   ├── auth.route.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.types.ts
│   │   │   └── auth.validation.ts
│   │   ├── booking/               # Ticket booking, history & cancellation
│   │   │   ├── booking.controller.ts
│   │   │   ├── booking.repository.ts
│   │   │   ├── booking.route.ts
│   │   │   ├── booking.service.ts
│   │   │   ├── booking.types.ts
│   │   │   └── booking.validation.ts
│   │   └── event/                 # Event CRUD, search & seat calculation
│   │       ├── event.controller.ts
│   │       ├── event.repository.ts
│   │       ├── event.route.ts
│   │       ├── event.service.ts
│   │       ├── event.types.ts
│   │       └── event.validation.ts
│   ├── routes/                    # Central API route registry
│   │   └── index.ts
│   ├── types/                     # Global TypeScript type extensions
│   │   └── express.d.ts
│   ├── utils/                     # Reusable JWT, error & response helpers
│   │   ├── ApiError.ts
│   │   ├── jwt.ts
│   │   └── sendResponse.ts
│   ├── validations/               # Shared Zod parameter schemas
│   │   └── common.validation.ts
│   ├── app.ts                     # Express app & middleware pipeline
│   └── server.ts                  # Server entry point & graceful shutdown
├── .env.example                   # Environment variable template
├── .gitignore                     # Git ignored files & secrets
├── package.json                   # Project dependencies & scripts
├── pnpm-lock.yaml                 # Exact dependency lockfile
├── pnpm-workspace.yaml            # pnpm workspace configuration
├── schema.sql                     # PostgreSQL tables, constraints & triggers
└── tsconfig.json                  # Strict TypeScript compiler config
```

---

## 🗄️ Database Schema Overview

| Table | Key Columns & Constraints | Business Integrity Rules |
| :--- | :--- | :--- |
| 👤 **`users`** | `id` (PK), `name`, `email` (`UNIQUE`), `password`, `role` (`attendee` \| `organizer`), `created_at`, `updated_at` | Passwords hashed via `bcrypt`; never returned in any API response |
| 📅 **`events`** | `id` (PK), `title`, `description`, `category`, `date`, `location`, `total_seats` (`> 0`), `available_seats` (`0..total_seats`), `price` (`NUMERIC(10,2) >= 0`), `organizer_id` (FK), `created_at`, `updated_at` | `available_seats` initialized to `total_seats` on creation and recalculated dynamically on updates |
| 🎫 **`bookings`** | `id` (PK), `event_id` (FK `ON DELETE CASCADE`), `attendee_id` (FK), `tickets_booked` (`> 0`), `total_price` (`NUMERIC(10,2)`), `status` (`confirmed` \| `cancelled`), `created_at`, `updated_at` | Events with `confirmed` bookings cannot be deleted; deleting an event cascades remaining `cancelled` bookings |

---

## ⚙️ Local Setup & Installation

1. **Clone the repository**
   ```bash
   git clone [https://github.com/hridoy-web/event-hive-backend-server.git](https://github.com/hridoy-web/event-hive-backend-server.git)
   cd event-hive-backend-server
   ```

2. **Install dependencies with `pnpm`**
   ```bash
   pnpm install
   ```

3. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in your credentials:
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

4. **Initialize PostgreSQL schema**
   Execute `schema.sql` in your PostgreSQL database (NeonDB SQL Editor or `psql`) to create tables, constraints, and `updated_at` triggers.

5. **Run typecheck & start development server**
   ```bash
   pnpm run typecheck
   pnpm dev
   ```

---

## 📡 API Reference & Verified Responses

All endpoints are mounted under `/api/v1` and adhere strictly to `snake_case` JSON contracts.

### 🔐 1. Authentication Module (`/api/v1/auth`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/signup` | Public | Register a new `attendee` (default) or `organizer` account (`201 Created`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate credentials and issue a signed JWT token (`200 OK`) |

<table>
  <tr>
    <td width="50%" align="center">
      <strong>User Registration (<code>201 Created</code>)</strong><br/><br/>
      <img src="./docs/images/user-signUp.png" alt="User Signup Response" />
    </td>
    <td width="50%" align="center">
      <strong>User Login & JWT Issue (<code>200 OK</code>)</strong><br/><br/>
      <img src="./docs/images/user-login.png" alt="User Login Response" />
    </td>
  </tr>
</table>

<details>
<summary>📋 <strong>View Sample Request & Response Payloads (Auth)</strong></summary>

**`POST /api/v1/auth/signup` — Request Body:**
```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

**`POST /api/v1/auth/signup` — Response (`201 Created`):**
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

**`POST /api/v1/auth/login` — Request Body:**
```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

**`POST /api/v1/auth/login` — Response (`200 OK`):**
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

### 📅 2. Events Module (`/api/v1/events`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/events` | `organizer` | Create an event with `organizer_id` extracted from JWT (`201 Created`) |
| `GET` | `/api/v1/events` | Public | List all events newest-first; supports `?search=` (`ILIKE` on title/description) |
| `GET` | `/api/v1/events/:id` | Public | Fetch single event details with nested `organizer` object (`200 OK`) |
| `PATCH` | `/api/v1/events/:id` | Owner `organizer` | Partially update event fields and recalculate `available_seats` (`200 OK`) |
| `DELETE` | `/api/v1/events/:id` | Owner `organizer` | Delete event if zero `confirmed` bookings exist (`200 OK`, `data: null`) |

<div align="center">
  <br/>
  <strong>Create Event Endpoint (<code>POST /api/v1/events</code> — <code>201 Created</code>)</strong><br/><br/>
  <img src="./docs/images/create-event.png" alt="Create Event Response" width="85%" />
</div>

<details>
<summary>📋 <strong>View Sample Request & Response Payloads (Events)</strong></summary>

**`POST /api/v1/events` — Request Body (`Authorization: Bearer <JWT_TOKEN>`):**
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

**`POST /api/v1/events` — Response (`201 Created`):**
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

**`PATCH /api/v1/events/:id` — Request Body:**
```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

</details>

---

### 🎟️ 3. Bookings Module (`/api/v1/bookings`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/bookings` | Authenticated | Atomically reserve tickets, compute `total_price`, and decrement seats (`201 Created`) |
| `GET` | `/api/v1/bookings` | Authenticated | Retrieve current user's booking history with nested `event` details (`200 OK`) |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Booking Owner | Cancel a confirmed booking before event start and restore available seats (`200 OK`) |

<div align="center">
  <br/>
  <strong>Book Event Tickets Endpoint (<code>POST /api/v1/bookings</code> — <code>201 Created</code>)</strong><br/><br/>
  <img src="./docs/images/Tickets-Booked.png" alt="Tickets Booked Response" width="85%" />
</div>

<details>
<summary>📋 <strong>View Sample Request & Response Payloads (Bookings)</strong></summary>

**`POST /api/v1/bookings` — Request Body (`Authorization: Bearer <JWT_TOKEN>`):**
```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

**`POST /api/v1/bookings` — Response (`201 Created`):**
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

**`GET /api/v1/bookings` — Response (`200 OK`):**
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

## 📦 Standardized Response Format

- ✅ **Success Payload:**
  ```json
  {
    "success": true,
    "message": "Operation description",
    "data": {}
  }
  ```
- ❌ **Error Payload:**
  ```json
  {
    "success": false,
    "message": "Validation Error",
    "errors": [
      { "field": "tickets_booked", "message": "Must be at least 1" }
    ]
  }
  ```