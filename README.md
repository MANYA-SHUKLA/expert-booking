# Real-Time Expert Session Booking System

A full-stack booking system with **React** (frontend), **Node.js + Express + MongoDB** (backend), and **Socket.io** for real-time slot updates.

## Features

- **Expert listing** — Search by name, filter by category, pagination, loading & error states
- **Expert detail** — Full profile and available time slots **grouped by date**, updating in **real time** when another user books
- **Booking flow** — Form with name, email, phone, date, time slot, notes; validation; success message; booked slots disabled
- **My Bookings** — View bookings by email with status: Pending, Confirmed, Completed
- **Double-booking prevention** — Same expert + date + time slot cannot be booked twice (race-safe via unique index + server check)
- **Real-time** — Socket.io pushes slot updates to all clients viewing that expert

## Tech Stack

- **Frontend:** React 18, React Router, Socket.io client, Vite
- **Backend:** Node.js, Express, MongoDB (Mongoose), Socket.io, express-validator
- **Styling:** Plain CSS (separate files), no Tailwind; animations, hover effects, SVG icons, custom favicon

## Project structure

```
expert-booking/
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── server.js
│   ├── .env
│   ├── swagger.yaml
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── styles/
│   │   ├── api.js
│   │   ├── useSocket.js
│   │   └── App.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── README.md
```

## Setup

### Prerequisites

- Node.js 18+
- MongoDB running locally (or set `MONGODB_URI` in backend `.env`)

### Backend

```bash
cd backend
npm install
cp .env.example .env   # edit if needed
npm run seed          # seed experts with sample slots
npm run dev           # start on http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
npm run dev           # start on http://localhost:3000
```

Vite proxies `/api` and `/socket.io` to the backend, so use the app at **http://localhost:3000**.

## API

OpenAPI (Swagger) spec: `backend/swagger.yaml`. Serve it with Swagger UI or any OpenAPI viewer.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/experts` | List experts (query: page, limit, search, category) |
| GET | `/api/experts/:id` | Get expert by ID |
| GET | `/api/experts/:id/slots` | Get available slots grouped by date |
| POST | `/api/bookings` | Create booking |
| PATCH | `/api/bookings/:id/status` | Update booking status |
| GET | `/api/bookings?email=` | Get bookings by email |

## Environment variables (backend)

- `PORT` — Server port (default 5001)
- `MONGODB_URI` — MongoDB connection string
- `CLIENT_URL` — Frontend origin for CORS and Socket.io (e.g. http://localhost:3000)
- `NODE_ENV` — development | production
