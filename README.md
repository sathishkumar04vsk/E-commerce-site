# TestMart – Full-Stack E-Commerce Manual Testing Project

A deliberately small but realistic React + Node.js e-commerce application for teaching hands-on manual testing.

## Features

- Registration and login
- Product search and category filtering
- Stock visibility
- Shopping cart and quantity updates
- Coupon validation
- Address validation
- COD and test-card payment selection
- Order placement and order history
- REST APIs suitable for Postman
- JSON persistence suitable for beginner database/data validation
- Optional practice-defect mode

## Run locally

Requirements: a recent Node.js LTS release and npm.

```bash
npm install
npm run dev
```

Open:

- Frontend: http://localhost:5173
- API: http://localhost:4000/api

## Demo accounts

- Customer: `customer@example.com` / `password`
- Admin: `admin@example.com` / `password`

## Reset data

```bash
npm run reset
```

## Practice-defect mode

The server defaults to `PRACTICE_BUGS=true`. In this mode, the backend returns an order total that does not subtract a valid coupon discount. Students can find this using UI, API and data comparison.

To run the corrected reference behaviour:

```bash
PRACTICE_BUGS=false npm run dev
```

On Windows PowerShell:

```powershell
$env:PRACTICE_BUGS="false"; npm run dev
```

## Teaching documents

- `docs/MANUAL_TESTING_GUIDE.md`
- `docs/REQUIREMENTS.md`
- `docs/API_TESTING.md`
- `docs/KNOWN_PRACTICE_DEFECTS.md`
