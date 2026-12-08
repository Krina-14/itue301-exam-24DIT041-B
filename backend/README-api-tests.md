# SwiftParcel API Test Guide (Postman)

Base URL: `http://localhost:5000/api/v1`

For protected endpoints, set header:
`Authorization: Bearer <TOKEN>`

---

## 1. Health Check
- **GET** `/health`
- **Expected:** `200 OK`
```json
{ "success": true, "message": "SwiftParcel API is running" }
```

---

## 2. Register Customer (Public)
- **POST** `/auth/register`
- **Body:**
```json
{
  "name": "Aarav Patel",
  "email": "aarav@example.com",
  "password": "Password@123",
  "phone": "9876543210",
  "role": "agent"
}
```
- **Expected:** `201 Created` (`role` in body is ignored and forced to `"customer"`; password is never returned)

### Failure Case — Duplicate Email (`409`)
- Repeat the exact same `POST /auth/register` request with `"email": "aarav@example.com"`.
- **Expected:** `409 Conflict`
```json
{ "success": false, "message": "email already exists" }
```

---

## 3. Login (Public)
- **POST** `/auth/login`
- **Body (Customer):**
```json
{
  "email": "aarav@example.com",
  "password": "Password@123"
}
```
- **Body (Seeded Agent):**
```json
{
  "email": "agent@swiftparcel.com",
  "password": "Agent@123"
}
```
- **Expected:** `200 OK` returning `{ "success": true, "token": "<JWT>", "customer": { ... } }`
- **Wrong Password / Unknown Email:** `401 Unauthorized`

---

## 4. List Hubs (Public)
- **GET** `/hubs`
- **Expected:** `200 OK` returning `{ "success": true, "hubs": [ ... ] }`
- Copy an operational hub `_id` (e.g. Ahmedabad) and the non-operational hub `_id` (Mumbai) for the parcel tests below.

---

## 5. Toggle Hub Operational Status (Agent Only)
- **PATCH** `/hubs/<HUB_ID>`
- **Headers:** `Authorization: Bearer <AGENT_TOKEN>`
- **Body:** None
- **Expected:** `200 OK` with updated `hub.isOperational` flipped.

### Failure Case — No Token (`401`)
- Call `PATCH /hubs/<HUB_ID>` without an `Authorization` header.
- **Expected:** `401 Unauthorized`

### Failure Case — Customer Calling Agent Route (`403`)
- Call `PATCH /hubs/<HUB_ID>` with `<CUSTOMER_TOKEN>`.
- **Expected:** `403 Forbidden`

### Failure Case — Bad ObjectId (`400`)
- Call `PATCH /hubs/not-a-valid-id` with `<AGENT_TOKEN>`.
- **Expected:** `400 Bad Request`
```json
{ "success": false, "message": "Invalid id" }
```

---

## 6. Book a Parcel (Customer Only)
- **POST** `/parcels`
- **Headers:** `Authorization: Bearer <CUSTOMER_TOKEN>`
- **Body:**
```json
{
  "originHubId": "<OPERATIONAL_HUB_ID>",
  "destinationCity": "Bengaluru",
  "weightKg": 2,
  "serviceType": "express",
  "charge": 1
}
```
- **Expected:** `201 Created` (`charge` in body is ignored; server computes `135` and generates `trackingId`).

### Failure Case — Non-Operational Hub (`400`)
- Use the Mumbai hub `_id` (`isOperational: false`) in `originHubId`.
- **Expected:** `400 Bad Request`

---

## 7. View My Parcels (Customer Only)
- **GET** `/parcels/my`
- **Headers:** `Authorization: Bearer <CUSTOMER_TOKEN>`
- **Expected:** `200 OK` returning `{ "success": true, "parcels": [ ... ] }` sorted newest first with `originHubId` populated (`name`, `city`).

---

## 8. Cancel Parcel (Parcel Owner Only)
- **PATCH** `/parcels/<PARCEL_ID>/cancel`
- **Headers:** `Authorization: Bearer <CUSTOMER_TOKEN>`
- **Expected:** `200 OK` returning updated populated parcel with `status: "cancelled"`.

### Failure Case — Cancelling Someone Else's Parcel (`403`)
- Register/login a second customer (`customer2@example.com`), then call `PATCH /parcels/<CUSTOMER1_PARCEL_ID>/cancel` with `<CUSTOMER2_TOKEN>`.
- **Expected:** `403 Forbidden`

### Failure Case — Cancelling a Non-Booked Parcel (`400`)
- First have an agent move a parcel from `booked` to `in-transit`, OR try cancelling an already `cancelled` parcel.
- **Expected:** `400 Bad Request`

---

## 9. Advance Parcel Status (Agent Only)
- **PATCH** `/parcels/<PARCEL_ID>/status`
- **Headers:** `Authorization: Bearer <AGENT_TOKEN>`
- **Body:**
```json
{
  "status": "in-transit"
}
```
- **Expected:** `200 OK` returning updated parcel (`booked` → `in-transit` → `out-for-delivery` → `delivered`).

### Failure Case — Skipping or Reversing a Status (`400`)
- On a `booked` parcel, send:
```json
{
  "status": "delivered"
}
```
- **Expected:** `400 Bad Request` with `"Invalid status transition from 'booked' to 'delivered'"`.

### Failure Case — Customer Calling Agent Status Route (`403`)
- Call `PATCH /parcels/<PARCEL_ID>/status` with `<CUSTOMER_TOKEN>`.
- **Expected:** `403 Forbidden`
