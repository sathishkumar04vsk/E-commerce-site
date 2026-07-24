# Hands-On Manual Testing Guide

## Suggested Teaching Flow

### Session 1 – Requirement Analysis

- Review `REQUIREMENTS.md`.
- Identify missing requirements and assumptions.
- Define scope and risks.
- Prepare an RTM skeleton.

### Session 2 – Test Design

Prepare scenarios for:

- Registration
- Login
- Search and filters
- Cart
- Coupons
- Checkout
- Order history

Apply:

- Positive testing
- Negative testing
- Equivalence Partitioning
- Boundary Value Analysis
- Decision tables
- State transitions
- Error guessing

### Session 3 – UI Execution

Students should execute at least 20 test cases and record:

- Expected result
- Actual result
- Status
- Screenshot/video evidence
- Browser and environment

### Session 4 – API Testing

Use Postman or another REST client to test:

- Authentication
- Products
- Coupon validation
- Order placement
- Order history

### Session 5 – DevTools and Data Validation

- Inspect requests in the Network tab.
- Compare checkout UI totals with API payloads and responses.
- Inspect localStorage for token, user and cart.
- Inspect `server/data/db.json` after order creation.

### Session 6 – Defect Reporting and Closure

- Create professional bug reports.
- Classify severity and priority.
- Retest with practice bugs disabled.
- Run regression tests.
- Prepare a test summary report.

## High-Value Test Ideas

1. Register with blank fields.
2. Register with invalid email.
3. Test password lengths 7, 8, 20 and 21.
4. Register with duplicate email in different letter case.
5. Login with valid and invalid credentials.
6. Open `/orders` after removing the token.
7. Search using partial text and no-result text.
8. Filter every category.
9. Add an out-of-stock product.
10. Add the same item repeatedly beyond quantity 5.
11. Change quantities and verify subtotal.
12. Apply valid, invalid, expired and below-minimum coupons.
13. Test postal codes with 5, 6 and 7 digits.
14. Compare UI total, order API response and stored order.
15. Verify stock reduction after order placement.
16. Refresh during checkout.
17. Use Back after order submission.
18. Create two orders and verify sorting.
19. Test responsive layout.
20. Test keyboard navigation and labels.

## Deliverables

- Test plan
- Test scenarios
- Detailed test cases
- Test data sheet
- RTM
- Defect reports
- Daily test status
- Final test summary
