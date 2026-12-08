# SwiftParcel

Courier booking and parcel tracking full-stack application ("The Dispatch Office").

## Project Structure

- `/backend` — Express + Mongoose REST API (CommonJS, entry `server.js`, base path `/api/v1/`)
- `/frontend` — React + Vite client application (JavaScript)

## Environment Setup

1. Copy `backend/.env.example` to `backend/.env` and fill in your MongoDB URI, JWT secret, and port.
2. Copy `frontend/.env.example` to `frontend/.env`.

## Richardson Maturity Model

SwiftParcel's REST API targets **Level 2**: endpoints represent domain resources via clean noun URLs (`/api/v1/hubs`, `/api/v1/parcels`) and use semantically appropriate HTTP verbs (`GET`, `POST`, `PATCH`) paired with standard status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`).
It stops short of **Level 3** because responses return plain JSON payloads without embedded HATEOAS hypermedia links (`_links`) for state transitions.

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

**Interpretation:** _Placeholder — add one sentence comparing average cache MISS vs cache HIT latency from your observed Postman/server logs._

## Scaling analysis

1. With 3 instances behind a load balancer, each instance has its own `node-cache` memory, so a `PATCH` that invalidates the cache on instance A leaves stale hubs on B and C, and hit-rates are fragmented.
2. The in-process `EventEmitter` only exists inside the instance that handled the request, so if that instance crashes or restarts the notification is lost and no other instance can process it, and events cannot be retried or shared.
3. Replace `node-cache` with a shared Redis cache (with TTL + delete on update), and replace the `EventEmitter` with a durable message queue/broker (RabbitMQ, BullMQ on Redis, or Kafka) with workers.
4. This keeps the API instances stateless (no state in process memory), so any instance can be added or killed and horizontal scaling works.
