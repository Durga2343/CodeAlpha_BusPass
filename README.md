# Cloud-Based Bus Pass and Ticket Booking System (CloudBus)

A production-oriented, full-stack web platform for intercity bus ticket booking and verifiable digital bus passes, engineered to prevent ticket loss, ticket theft, duplicate seat bookings, and client-side price tampering.

---

## Core Architecture & Security Guarantees

- **Stateless Horizontal Scalability**: Zero server-side sessions or local file storage for tickets; JWT authentication allows multiple Node.js/Express instances to run behind an AWS Application Load Balancer or Render reverse proxy.
- **Atomic Seat Locking**: Uses a dedicated `SeatReservation` collection in MongoDB with a unique compound index on `{ bus: 1, travelDate: 1, seatNumber: 1 }`. Concurrent booking requests racing for the same seat are resolved atomically by MongoDB (returning `409 Conflict` to the losing request).
- **Backend-Authoritative Pricing**: Any fare or total amount sent by the client is ignored; the backend reads the bus fare directly from MongoDB and computes `totalAmount = seats.length * bus.price`.
- **Cryptographically Signed QR Passes**: Each booking generates a unique reference (`CBP-YYYYMMDD-XXXXXXXX`) and an HMAC-SHA256 signature (`QR_SECRET`) embedded inside a verifiable QR payload (`POST /api/bookings/verify`) and downloadable PDF boarding pass.
- **Role-Based Access Control (RBAC)**: `bcrypt`-hashed passwords, signed JWT bearer tokens, and `requireAdmin` middleware protecting fleet, route, schedule, pricing, user, and analytics endpoints.

---

## Project Structure

```text
BUS/
├── frontend/                  # React + Vite + Tailwind CSS + Axios + Lucide + QR + jsPDF
│   ├── src/
│   │   ├── assets/            # Brand & travel imagery
│   │   ├── components/        # Navbar, Footer, SearchForm, BusCard, SeatMap, TicketModal, Pagination
│   │   ├── context/           # AuthContext, BookingContext
│   │   ├── hooks/             # useDebounce, useAsyncAction
│   │   ├── pages/             # Home, Login, Register, BusResults, SeatSelection, UserDashboard, AdminDashboard, VerifyTicket
│   │   ├── services/          # Axios client, authService, busService, bookingService, ticketPdf
│   │   └── utils/             # Currency/date formatters & seat layout helpers
│   ├── .env.example
│   └── vercel.json
├── backend/                   # Node.js + Express + Mongoose + Zod + JWT + QRCode
│   ├── config/                # env.js, db.js
│   ├── controllers/           # auth, bus, booking, admin, health
│   ├── middleware/            # auth.js, validate.js, errorHandler.js
│   ├── models/                # User, Bus, Route, Booking, SeatReservation
│   ├── routes/                # authRoutes, busRoutes, bookingRoutes, adminRoutes, healthRoutes
│   ├── services/              # qrService, seedService
│   ├── tests/                 # Supertest + MongoDB integration & security test suite
│   ├── utils/                 # ApiError, asyncHandler, crypto, pagination, runSeed
│   └── .env.example
├── render.yaml                # Render Web Service blueprint
└── README.md
```

---

## Local Development Setup

### 1. Configure Backend Environment

Create `backend/.env` based on `backend/.env.example`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/cloudbus?retryWrites=true&w=majority
JWT_SECRET=your_long_random_jwt_secret
JWT_EXPIRES_IN=7d
QR_SECRET=your_long_random_qr_hmac_secret
CORS_ORIGIN=http://localhost:5173
INSTANCE_ID=local-node-1
```

### 2. Install & Seed Backend

```bash
cd backend
npm install
npm run seed
npm run dev
```

Health check: `GET http://localhost:5000/api/health`

### 3. Configure & Run Frontend

Create `frontend/.env` based on `frontend/.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

### Seeded Development Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| Passenger | `passenger@cloudbus.com` | `Pass@123` |
| Admin | `admin@cloudbus.com` | `Admin@123` |

---

## Automated Testing

The backend test suite (`backend/tests/api.test.js`) uses `node --test`, `supertest`, and an isolated `mongodb-memory-server` instance to verify:
1. Health check endpoint (`/api/health`)
2. Registration, duplicate email rejection, and JWT login
3. Paginated route & date bus search
4. Live seat availability map
5. Backend-authoritative pricing (rejects tampered client prices) & QR code generation
6. Concurrent duplicate seat booking prevention (`201` vs `409 Conflict`)
7. HMAC-SHA256 QR verification & tamper rejection
8. Eligible booking cancellation & atomic seat release
9. Admin authorization enforcement (`403` for non-admin, full CRUD & stats for admin)
10. Input validation & error handling (`400`, `401`, `404`)

Run tests:

```bash
cd backend
npm test
```

Build & lint frontend:

```bash
cd frontend
npm run lint
npm run build
```

---

## Cloud Deployment Guide

### 1. MongoDB Atlas
1. Create a MongoDB Atlas cluster (M0+ for dev, M10+ recommended for production).
2. Create a database user with read/write privileges on the `cloudbus` database.
3. Configure Network Access (allow your Render / AWS VPC CIDR or NAT Gateway IP).
4. Copy the SRV connection string into `MONGO_URI`.

### 2. Frontend on Vercel
1. Import the repository into Vercel and set **Root Directory** to `frontend`.
2. Framework preset: **Vite** (`npm run build`, output directory `dist`).
3. Add environment variable `VITE_API_URL=https://<your-backend-domain>/api`.
4. `frontend/vercel.json` handles SPA client-side route rewrites automatically.

### 3. Backend on Render
1. Use the included `render.yaml` blueprint or create a Web Service with **Root Directory** `backend`.
2. Build Command: `npm install`, Start Command: `npm start`.
3. Set **Health Check Path** to `/api/health`.
4. Configure `MONGO_URI`, `CORS_ORIGIN` (your Vercel URL), `JWT_SECRET`, `QR_SECRET`, and `NODE_ENV=production`.

### 4. AWS EC2, Application Load Balancer (ALB) & Auto Scaling Group (ASG)

> **Note:** Cloud autoscaling is **prepared in code and configuration** (stateless API + `/api/health` check), and becomes active only after you provision and load-test the AWS resources below.

#### Step A: Prepare EC2 Instance / Golden AMI
1. Launch an Ubuntu 24.04 LTS EC2 instance (`t3.small` or larger).
2. Install Node.js 20+ and PM2 (`npm i -g pm2`).
3. Clone the repo, install `backend` dependencies (`npm ci --omit=dev`), and inject secrets securely via AWS Systems Manager Parameter Store or EC2 User Data into `backend/.env` (with `NODE_ENV=production` and `PORT=5000`).
4. Start the API with PM2 and enable startup persistence:
   ```bash
   cd /opt/cloudbus/backend
   pm2 start server.js --name cloudbus-api -i max
   pm2 save
   pm2 startup
   ```
5. Create an **AMI** from this configured EC2 instance for the Auto Scaling Group.

#### Step B: Application Load Balancer (ALB)
1. Create an **ALB Target Group** (Protocol: HTTP, Port: `5000`, Target Type: Instance).
2. Configure **Health Checks**:
   - Path: `/api/health`
   - Healthy threshold: `2`, Unhealthy threshold: `3`, Interval: `30s`, Timeout: `5s`
   - Success codes: `200` (returns `503` automatically if MongoDB Atlas disconnects).
3. Create an internet-facing **Application Load Balancer** listening on HTTPS (`443`, ACM certificate) forwarding traffic to the Target Group.
4. Restrict the EC2 Security Group to allow port `5000` inbound **only from the ALB Security Group**.

#### Step C: Auto Scaling Group (CPU-Based Scaling)
1. Create a **Launch Template** referencing your CloudBus AMI, instance type (`t3.small`), and EC2 Security Group.
2. Create an **Auto Scaling Group** across at least 2 Availability Zones, attached to your ALB Target Group, with **ALB Health Check** enabled (`HealthCheckGracePeriod: 120s`).
3. Set capacity (example): `Min = 2`, `Desired = 2`, `Max = 6`.
4. Add a **Target Tracking Scaling Policy**:
   - Metric type: **Average CPU Utilization** (`ASGAverageCPUUtilization`)
   - Target value: **60%**
   - Instance warmup: **120 seconds**
5. Verify autoscaling in AWS by running a load test (e.g., `autocannon` or `k6` against `/api/buses`) and confirming CloudWatch triggers scale-out and the ALB registers healthy new instances via `/api/health`.

