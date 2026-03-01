# Loan Utilization Tracking System

Full-stack MERN web application for the **Ministry of Social Justice & Empowerment (MoSJE), India**. Enables beneficiaries to upload geo-tagged proof of assets purchased with loan funds, officers to review and approve submissions, and AI-based fraud detection scoring.

## Tech Stack

- **Frontend:** React, Tailwind CSS, React Router, Axios, Context API, PWA (Vite Plugin PWA), IndexedDB
- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcrypt, Multer, Helmet, express-rate-limit

## Features

- **Beneficiary:** Dashboard, upload asset proof (image/video) with geolocation & timestamp, offline queue with auto-sync, submission history
- **Officer:** View assigned beneficiaries, filter submissions, approve/reject with remarks, analytics (totals, fraud flagged, loan type distribution)
- **Admin:** Add officers & beneficiaries, assign loans, edit loan details, overall statistics, export submissions as CSV
- **Auth:** Mobile + simulated OTP, JWT access + refresh token, role-based routes
- **AI:** Placeholder validation endpoint returning riskScore, duplicateCheck, objectDetected, geoMismatch

## Prerequisites

- Node.js 18+
- MongoDB (local or MongoDB Atlas)

## Setup

### 1. Clone / open project

```bash
cd loan-utilization-tracking
```

### 2. Environment

Copy the example env and set values:

```bash
cp .env.example .env
```

Edit `.env`:

- `MONGO_URI` – MongoDB connection string (e.g. `mongodb://localhost:27017/loan-utilization-tracking`)
- `JWT_SECRET`, `REFRESH_TOKEN_SECRET` – strong random strings for production
- `CLIENT_URL` – frontend URL (e.g. `http://localhost:3000`)

### 3. Install dependencies

**Root (server):**

```bash
npm install
```

**Client:**

```bash
cd client
npm install
```

Or from root:

```bash
npm run install:all
```

### 4. Seed database

From project root (with MongoDB running):

```bash
npm run seed
```

This creates:

- 1 Admin (mobile: `9999999999`, password: `admin123`)
- 2 Officers (`8888888881`, `8888888882` / `officer123`)
- 5 Beneficiaries (`7777777701`–`7777777705` / `ben123`)
- Sample loans and submissions

### 5. Run locally

**Terminal 1 – backend:**

```bash
npm run dev
```

Server runs at `http://localhost:5000`.

**Terminal 2 – frontend:**

```bash
cd client
npm run dev
```

App runs at `http://localhost:3000`. Vite proxies `/api` and `/uploads` to the backend.

### 6. Login

- Open `http://localhost:3000`
- Enter a seeded mobile (e.g. `9999999999` for admin)
- Click **Send OTP**
- In development, the 6-digit OTP is logged in the server terminal (or returned in the response); enter it and click **Verify & Login**

## Project structure

```
loan-utilization-tracking/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── index.js
│   └── ...
├── uploads/                 # Created at runtime for file uploads
├── .env.example
├── package.json
└── README.md
```

## API overview

- `POST /api/auth/request-otp` – send OTP to mobile
- `POST /api/auth/verify-otp` – verify OTP, returns user + accessToken
- `POST /api/auth/refresh` – refresh access token
- `GET /api/auth/me` – current user (protected)
- `GET/POST /api/users` – admin: list, add officer/beneficiary
- `GET/POST/PUT /api/loans` – loans (role-based)
- `GET /api/loans/beneficiary/:id?` – beneficiary loans
- `POST /api/submissions` – create submission (beneficiary, multipart)
- `GET /api/submissions`, `/api/submissions/my`, `/api/submissions/officer` – list (role-based)
- `PUT /api/submissions/:id/status` – officer: approve/reject
- `POST /api/submissions/ai/validate` – placeholder AI validation
- `GET /api/admin/stats` – admin statistics
- `GET /api/admin/export/submissions` – CSV export

## PWA

The client is set up as a PWA (Vite PWA plugin): manifest, service worker, cache. Add `icon-192.png` and `icon-512.png` in `client/public/` for full PWA icons.

## Security

- Helmet, rate limiting, file type/size validation, bcrypt, JWT with refresh, env-based secrets, CORS and cookie options for production.

## License

MIT.
