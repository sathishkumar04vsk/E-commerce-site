# Product Requirements

## Authentication

1. A new user can register using name, valid email and a password of 8–20 characters.
2. Duplicate email addresses must be rejected.
3. A registered, unlocked user can log in.
4. Invalid login attempts must show a generic error.
5. Protected pages must require authentication.

## Products

1. Users can view all products.
2. Users can search by name or description.
3. Users can filter by category.
4. Out-of-stock products cannot be added to cart.

## Cart

1. Users can add available products.
2. Quantity must remain between 1 and 5.
3. Users can remove items.
4. Subtotal must equal the sum of price × quantity.

## Coupons

1. `SAVE10` gives 10% off orders of at least ₹1,000.
2. `FLAT500` gives ₹500 off orders of at least ₹5,000.
3. `EXPIRED20` must be rejected.

## Checkout

1. Name, address, city and a six-digit postal code are required.
2. Payment method must be COD or CARD.
3. Tax is 18% of subtotal.
4. Delivery is free at ₹2,000 or above; otherwise ₹99.
5. Total = subtotal + tax + delivery − discount.
6. Ordered stock must be reduced.
7. The order must appear in order history.
