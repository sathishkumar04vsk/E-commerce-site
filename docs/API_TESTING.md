# API Testing Reference

Base URL: `http://localhost:4000/api`

## Health

```http
GET /health
```

## Login

```http
POST /auth/login
Content-Type: application/json

{
  "email": "customer@example.com",
  "password": "password"
}
```

Copy the returned token and use:

```http
Authorization: Bearer <token>
```

## Products

```http
GET /products
GET /products?q=mouse
GET /products?category=Office
GET /products/1
GET /products/999
```

## Validate Coupon

```http
POST /coupons/validate
Authorization: Bearer <token>
Content-Type: application/json

{
  "code": "SAVE10",
  "subtotal": 2499
}
```

## Create Order

```http
POST /orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "items": [{"productId": 2, "quantity": 1}],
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

## Order History

```http
GET /orders
Authorization: Bearer <token>
```

## API Checks

- Status codes
- Required fields
- Invalid data types
- Authentication and authorisation
- Error-message consistency
- Response schema
- Calculation accuracy
- Stock validation
- Duplicate requests
- Response time
