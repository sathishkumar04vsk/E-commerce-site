# Trainer-Only Practice Defect Guide

Do not share this file before student execution.

## Seeded Defect 1 – Coupon Discount Not Deducted by Backend

**Condition:** Server runs with `PRACTICE_BUGS=true`.

**Steps:**

1. Log in.
2. Add an item worth at least ₹1,000.
3. Apply `SAVE10`.
4. Place the order.
5. Compare checkout total with order-history total or API response.

**Expected:** Total = subtotal + tax + delivery − discount.

**Actual:** Backend order total ignores the discount.

**Suggested severity:** Major.

**Teaching value:** UI/API inconsistency, calculation testing, Network tab, backend validation, defect evidence and regression.

## Additional Exploratory Targets

These are not guaranteed defects; students should verify them as test conditions:

- Accessibility and keyboard behaviour.
- Cart persistence after logout.
- Duplicate order submission under rapid clicks.
- Client/server validation consistency.
- Authentication data in localStorage.
- Browser and responsive layout differences.
