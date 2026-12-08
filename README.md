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
