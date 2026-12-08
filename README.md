# SwiftParcel

Courier booking and parcel tracking full-stack application (**"The Dispatch Office"**), built with Express + Mongoose (`/backend`) and React + Vite (`/frontend`).

---

## Folder Structure

```text
itue301-exam-24DIT041-B/
├── backend/
│   ├── config/          # MongoDB connection (db.js)
│   ├── controllers/     # Auth, Hub, Parcel, Customer request handlers
│   ├── events/          # Shared Node.js EventEmitter instance
│   ├── listeners/       # Non-blocking parcel notification listener
│   ├── middleware/      # requestLogger, authGuard, authorize, validateParcel, notFound, errorHandler
│   ├── models/          # Mongoose schemas: Customer, Hub, Parcel
│   ├── routes/          # Express routers under /api/v1
│   ├── seed/            # Idempotent hub, agent, and admin seeder (seedHubs.js)
│   ├── utils/           # charge.js, trackingId.js, parcelRules.js, cache.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── api/         # Fetch client (client.js)
│   │   ├── components/  # NavBar, ParcelCard, ProtectedRoute, RouteJourney, StampBadge
│   │   ├── context/     # AuthContext + homeFor(role)
│   │   ├── pages/       # LoginPage, BookParcelPage, MyParcelsPage, AgentPanel, CustomersPage
│   │   ├── utils/       # gsapSetup.js, parcelFlow.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   └── package.json
├── .gitignore
└── README.md
```

---

## MongoDB Setup

1. Ensure MongoDB Community Server is installed and running locally on `127.0.0.1:27017` (on macOS with Homebrew: `brew services start mongodb-community`), or use a MongoDB Atlas connection string.
2. Set `MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel` in `backend/.env` (or your Atlas URI).

---

## How to Run Backend

```bash
cd backend
npm install
cp .env.example .env   # then set a strong JWT_SECRET in .env
npm run seed
npm start
```

> **macOS Port Note:** `PORT=5001` is configured by default because macOS ControlCenter / AirPlay Receiver often binds port `5000`.

### Seeded Staff Credentials (`npm run seed`)
- **Delivery Agent:** `agent@swiftparcel.com` / `Agent@123` (`role: "agent"`)
- **Admin:** `admin@swiftparcel.com` / `Admin@123` (`role: "admin"`)

---

## How to Run Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

---

## API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/health` | Public | Server health check |
| `POST` | `/api/v1/auth/register` | Public | Register new customer (`role` forced to `customer`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return 1h JWT |
| `GET` | `/api/v1/hubs` | Public | List dispatch hubs (`node-cache`, `X-Cache: HIT/MISS`) |
| `PATCH` | `/api/v1/hubs/:id` | Agent / Admin | Toggle hub `isOperational` and invalidate cache |
| `POST` | `/api/v1/parcels` | Customer | Book parcel (server-side charge + `parcel-booked` event) |
| `GET` | `/api/v1/parcels/my` | Customer | List logged-in customer's parcels newest first |
| `GET` | `/api/v1/parcels` | Agent / Admin | List all customers' parcels (optional `?status=`) |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Customer (Owner) | Cancel a parcel while status is `booked` |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent / Admin | Advance parcel one step along `FLOW` |
| `GET` | `/api/v1/customers` | Admin | List all accounts (password excluded) |

---

## Richardson Maturity Model

SwiftParcel's REST API targets **Level 2**: endpoints represent domain resources via clean noun URLs (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/customers`) and use semantically appropriate HTTP verbs (`GET`, `POST`, `PATCH`) paired with standard status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`).
It stops short of **Level 3** because responses return plain JSON payloads without embedded HATEOAS hypermedia links (`_links`) for state transitions.

---

## Bundle Size Comparison (`npm run build`)

| Build Variant | Main Bundle (`index-*.js`) | Lazy Chunks (`AgentPanel-*.js` / `CustomersPage-*.js`) |
| --- | --- | --- |
| Before `React.lazy` (static import) | _TBD kB (gzip: TBD kB)_ | — |
| After `React.lazy` (code split) | _TBD kB (gzip: TBD kB)_ | _TBD kB (gzip: TBD kB)_ |

---

## GET /hubs response times

| Run | Cache Status (`X-Cache`) | Response Time (ms) |
| --- | --- | --- |
| 1 | MISS | _TBD_ |
| 2 | MISS | _TBD_ |
| 3 | MISS | _TBD_ |
| **MISS Average** | — | **_TBD_** |
| 1 | HIT | _TBD_ |
| 2 | HIT | _TBD_ |
| 3 | HIT | _TBD_ |
| **HIT Average** | — | **_TBD_** |

**Interpretation:** _Placeholder — add one sentence comparing average cache MISS vs cache HIT latency from your observed Postman/server logs (e.g., HIT is faster because it skips the MongoDB round trip and serves directly from memory)._

---

## Scaling analysis

1. With 3 instances behind a load balancer, each instance has its own `node-cache` memory, so a `PATCH` that invalidates the cache on instance A leaves stale hubs on B and C, and hit-rates are fragmented.
2. The in-process `EventEmitter` only exists inside the instance that handled the request, so if that instance crashes or restarts the notification is lost and no other instance can process it, and events cannot be retried or shared.
3. Replace `node-cache` with a shared Redis cache (with TTL + delete on update), and replace the `EventEmitter` with a durable message queue/broker (RabbitMQ, BullMQ on Redis, or Kafka) with workers.
4. This keeps the API instances stateless (no state in process memory), so any instance can be added or killed and horizontal scaling works.
