# TestMart API Documentation

This document describes every API implemented in `server/src/index.js`.

## Overview

- Base URL: `http://localhost:4000/api`
- Request and response format: JSON, except the default Express response for an unknown route
- Authentication: JWT bearer token
- Token lifetime: 2 hours
- Allowed browser origin: `http://localhost:5173`
- Default server port: `4000` (override with the `PORT` environment variable)
- Amounts are Indian rupees and are rounded to two decimal places where the server uses its money helper.

The API explicitly implements only `GET` and `POST`. There are no `PUT`, `PATCH`, or `DELETE` endpoints.

## Common Headers

For requests with a JSON body:

```http
Content-Type: application/json
```

For protected endpoints:

```http
Authorization: Bearer <jwt-token>
```

Protected endpoints return one of these authentication errors before running endpoint-specific validation:

### Missing bearer token — `401 Unauthorized`

```json
{
  "message": "Authentication required"
}
```

An empty token, a non-Bearer authorization scheme, and a missing `Authorization` header all produce this response.

### Invalid or expired token — `401 Unauthorized`

```json
{
  "message": "Invalid or expired token"
}
```

### Unexpected server failure — `500 Internal Server Error`

```json
{
  "message": "Unexpected server error"
}
```

This can be returned by any route when an unhandled error occurs. Malformed JSON also reaches the global error handler and currently returns this response.

## Endpoint Summary

| Method | Path | Authentication | Purpose |
|---|---|---:|---|
| `GET` | `/health` | No | Check API health and practice-defect mode |
| `POST` | `/auth/register` | No | Create a customer account |
| `POST` | `/auth/login` | No | Log in and obtain a JWT |
| `GET` | `/products` | No | List, search, and filter products |
| `GET` | `/products/:id` | No | Get one product |
| `POST` | `/coupons/validate` | Yes | Validate a coupon and calculate its discount |
| `POST` | `/orders` | Yes | Place an order |
| `GET` | `/orders` | Yes | Get the current user's order history |

---

## 1. Health Check

```http
GET /api/health
```

### Success — `200 OK`

```json
{
  "status": "ok",
  "practiceBugs": true
}
```

`practiceBugs` reflects the `PRACTICE_BUGS` environment variable. It defaults to `true`.

---

## 2. Register

```http
POST /api/auth/register
Content-Type: application/json
```

### Request body

| Field | Type | Required | Validation |
|---|---|---:|---|
| `name` | string | Yes | Must be truthy; leading/trailing whitespace is removed when stored |
| `email` | string | Yes | Must match the server's basic email pattern and be unique ignoring case |
| `password` | string | Yes | Length must be 8–20 characters |

New accounts always receive `role: "customer"` and `locked: false`.

### Example request

```json
{
  "name": "Asha Kumar",
  "email": "asha@example.com",
  "password": "password123"
}
```

### Created — `201 Created`

```json
{
  "user": {
    "id": 3,
    "name": "Asha Kumar",
    "email": "asha@example.com",
    "role": "customer",
    "locked": false
  },
  "token": "<jwt-token>"
}
```

The numeric ID depends on the current database. The password hash is never returned.

### Missing required value — `422 Unprocessable Entity`

```json
{
  "message": "Name, email and password are required"
}
```

### Invalid email — `422 Unprocessable Entity`

```json
{
  "message": "Enter a valid email address"
}
```

### Password outside 8–20 characters — `422 Unprocessable Entity`

```json
{
  "message": "Password must contain 8 to 20 characters"
}
```

### Duplicate email — `409 Conflict`

```json
{
  "message": "Email is already registered"
}
```

---

## 3. Login

```http
POST /api/auth/login
Content-Type: application/json
```

### Request body

| Field | Type | Required | Notes |
|---|---|---:|---|
| `email` | string | Yes | Email comparison is case-insensitive |
| `password` | string | Yes | Compared with the stored bcrypt hash |

### Example request

```json
{
  "email": "customer@example.com",
  "password": "password"
}
```

### Success — `200 OK`

```json
{
  "user": {
    "id": 1,
    "name": "Demo Customer",
    "email": "customer@example.com",
    "role": "customer",
    "locked": false
  },
  "token": "<jwt-token>"
}
```

### Missing required value — `422 Unprocessable Entity`

```json
{
  "message": "Email and password are required"
}
```

### Unknown email or incorrect password — `401 Unauthorized`

```json
{
  "message": "Invalid email or password"
}
```

### Locked account with correct credentials — `403 Forbidden`

```json
{
  "message": "Account is locked"
}
```

---

## 4. List, Search, or Filter Products

```http
GET /api/products
```

### Query parameters

| Parameter | Type | Required | Behavior |
|---|---|---:|---|
| `q` | string | No | Case-insensitive substring search in `name` or `description` |
| `category` | string | No | Exact, case-sensitive category match |

When both parameters are supplied, both filters are applied.

### Example requests

```http
GET /api/products
GET /api/products?q=mouse
GET /api/products?category=Office
GET /api/products?q=camera&category=Office
```

### Success — `200 OK`

```json
[
  {
    "id": 1,
    "name": "Wireless Mouse",
    "category": "Accessories",
    "price": 799,
    "stock": 12,
    "rating": 4.4,
    "description": "Ergonomic wireless mouse with silent clicks."
  }
]
```

No matches is also a successful response:

```json
[]
```

---

## 5. Get Product by ID

```http
GET /api/products/:id
```

The path value is converted to a number.

### Example request

```http
GET /api/products/2
```

### Success — `200 OK`

```json
{
  "id": 2,
  "name": "Mechanical Keyboard",
  "category": "Accessories",
  "price": 2499,
  "stock": 6,
  "rating": 4.6,
  "description": "Compact mechanical keyboard with tactile switches."
}
```

Stock may differ after orders have been placed.

### Missing or nonnumeric product ID — `404 Not Found`

```json
{
  "message": "Product not found"
}
```

---

## 6. Validate Coupon

```http
POST /api/coupons/validate
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

### Request body

| Field | Type | Required in practice | Behavior |
|---|---|---:|---|
| `code` | string | Yes | Trimmed and converted to uppercase |
| `subtotal` | number | Yes | Compared with the coupon minimum |

### Example request

```json
{
  "code": "SAVE10",
  "subtotal": 2499
}
```

### Success — `200 OK`

```json
{
  "code": "SAVE10",
  "discount": 249.9
}
```

The returned discount cannot exceed the supplied subtotal. Seeded coupons are:

| Code | Rule |
|---|---|
| `SAVE10` | 10% off when subtotal is at least ₹1,000 |
| `FLAT500` | ₹500 off when subtotal is at least ₹5,000 |
| `EXPIRED20` | Inactive and always rejected |

### Unknown, missing, or empty code — `404 Not Found`

```json
{
  "message": "Coupon not found"
}
```

### Inactive coupon — `422 Unprocessable Entity`

```json
{
  "message": "Coupon has expired"
}
```

### Subtotal below the coupon minimum — `422 Unprocessable Entity`

```json
{
  "message": "Minimum order value is ₹1000"
}
```

The amount in the message changes with the coupon.

---

## 7. Create Order

```http
POST /api/orders
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

### Request body

| Field | Type | Required | Validation |
|---|---|---:|---|
| `items` | array | Yes | Must contain at least one item |
| `items[].productId` | number or numeric value | Yes | Must identify an existing product |
| `items[].quantity` | integer | Yes | Must be from 1 through 5 |
| `address` | object | Yes | Must pass the address checks below |
| `address.name` | value | Yes | Must be truthy |
| `address.line1` | value | Yes | Must be truthy |
| `address.city` | value | Yes | Must be truthy |
| `address.postalCode` | string or number | Yes | Must contain exactly six ASCII digits |
| `paymentMethod` | string | Yes | Must be exactly `COD` or `CARD` |
| `couponCode` | string or `null` | No | See coupon behavior below |

The server uses current product prices and stock. A price supplied by the client is ignored.

### Example request

```json
{
  "items": [
    {
      "productId": 2,
      "quantity": 1
    }
  ],
  "address": {
    "name": "Demo Customer",
    "line1": "12 Test Street",
    "city": "Bengaluru",
    "postalCode": "560001"
  },
  "paymentMethod": "COD",
  "couponCode": "SAVE10"
}
```

### Calculation rules

- `subtotal` = sum of current product price × quantity
- `discount` = valid coupon discount
- `tax` = 18% of subtotal
- `delivery` = `0` when subtotal is at least ₹2,000; otherwise `99`
- Correct total = subtotal + tax + delivery − discount

When `PRACTICE_BUGS=true` (the default), the returned total intentionally does **not** subtract the discount:

```text
total = subtotal + tax + delivery
```

### Created — `201 Created`

Example below assumes product 2 costs ₹2,499, `SAVE10` is valid, and practice-defect mode is enabled:

```json
{
  "id": "ORD-1785116914696",
  "userId": 1,
  "items": [
    {
      "productId": 2,
      "name": "Mechanical Keyboard",
      "price": 2499,
      "quantity": 1
    }
  ],
  "address": {
    "name": "Demo Customer",
    "line1": "12 Test Street",
    "city": "Bengaluru",
    "postalCode": "560001"
  },
  "paymentMethod": "COD",
  "couponCode": "SAVE10",
  "subtotal": 2499,
  "discount": 249.9,
  "tax": 449.82,
  "delivery": 0,
  "total": 2948.82,
  "status": "Confirmed",
  "createdAt": "2026-07-27T01:48:34.696Z"
}
```

With `PRACTICE_BUGS=false`, the same example has `"total": 2698.92`.

On success, stock is reduced and the order is persisted before the response is sent.

### Empty or non-array items — `422 Unprocessable Entity`

```json
{
  "message": "Cart is empty"
}
```

### Invalid address or postal code — `422 Unprocessable Entity`

```json
{
  "message": "Enter a valid delivery address and 6-digit postal code"
}
```

### Invalid payment method — `422 Unprocessable Entity`

```json
{
  "message": "Select a valid payment method"
}
```

### Product does not exist — `404 Not Found`

```json
{
  "message": "Product 999 not found"
}
```

The product value in the message comes directly from `items[].productId`.

### Quantity is not an integer from 1 through 5 — `422 Unprocessable Entity`

```json
{
  "message": "Quantity must be between 1 and 5"
}
```

### Insufficient stock — `409 Conflict`

```json
{
  "message": "Mechanical Keyboard has insufficient stock"
}
```

The product name changes according to the failing item.

### Important coupon behavior during order creation

Order creation does not return coupon-specific validation errors. A coupon only affects the discount when its code exactly matches a stored code, it is active, and the subtotal meets its minimum. Otherwise, the order is still created with a zero discount. Unlike `/coupons/validate`, this comparison is case-sensitive and does not trim or uppercase the code.

---

## 8. Get Order History

```http
GET /api/orders
Authorization: Bearer <jwt-token>
```

### Success — `200 OK`

```json
[
  {
    "id": "ORD-1785116914696",
    "userId": 1,
    "items": [
      {
        "productId": 2,
        "name": "Mechanical Keyboard",
        "price": 2499,
        "quantity": 1
      }
    ],
    "address": {
      "name": "Demo Customer",
      "line1": "12 Test Street",
      "city": "Bengaluru",
      "postalCode": "560001"
    },
    "paymentMethod": "COD",
    "couponCode": "SAVE10",
    "subtotal": 2499,
    "discount": 249.9,
    "tax": 449.82,
    "delivery": 0,
    "total": 2948.82,
    "status": "Confirmed",
    "createdAt": "2026-07-27T01:48:34.696Z"
  }
]
```

Only orders whose `userId` matches the authenticated token are returned. Results are sorted newest first.

When the current user has no orders:

```json
[]
```

---

## Unsupported Methods and Paths

There are no update or delete APIs. Requests such as these have no matching route:

```http
PUT /api/products/1
PATCH /api/orders/ORD-123
DELETE /api/products/1
POST /api/products
GET /api/unknown
```

Express returns `404 Not Found` using its default non-JSON response, typically:

```text
Cannot PUT /api/products/1
```

The CORS middleware may answer browser preflight `OPTIONS` requests with `204 No Content`.

## Quick cURL Flow

Log in:

```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"customer@example.com","password":"password"}'
```

Copy the returned token, then list orders:

```bash
curl http://localhost:4000/api/orders \
  -H "Authorization: Bearer <jwt-token>"
```

Place an order:

```bash
curl -X POST http://localhost:4000/api/orders \
  -H "Authorization: Bearer <jwt-token>" \
  -H "Content-Type: application/json" \
  -d '{"items":[{"productId":2,"quantity":1}],"address":{"name":"Demo Customer","line1":"12 Test Street","city":"Bengaluru","postalCode":"560001"},"paymentMethod":"COD","couponCode":"SAVE10"}'
```

## Implementation Notes and Test Risks

- JWT payloads contain `id`, `email`, and `role`; authorization checks authentication only and does not enforce admin/customer roles.
- The protected middleware verifies the JWT signature and expiry but does not re-read the user or locked state from the database.
- Registration trims the stored name and email, but validation happens before trimming.
- Product category filtering and order coupon matching are case-sensitive.
- Coupon validation normalizes its code, but order creation does not.
- Invalid coupons are silently ignored by order creation.
- Multiple line items for the same product are checked independently against the original stock, so their combined quantity can exceed available stock.
- Order IDs use `ORD-` plus the current millisecond timestamp.
- Successful order creation changes `server/data/db.json`; use `npm run reset` to restore seed data.
