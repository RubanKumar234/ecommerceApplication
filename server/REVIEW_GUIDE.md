# Course review guide

## Reviewer access

After deploying the current backend, create a temporary reviewer account on the backend server:

```bash
cd ~/ecommerce/server
node scripts/createReviewer.js
```

The command creates a new administrator with a randomly generated password and displays the credentials once. Share them privately with the evaluator; do not commit them or put them in a public README. The account expires after seven days and has access to all demo admin actions, including editing products and delivery status. Use an isolated demo database and disable the account earlier if review is complete. The app's ordinary sign-up does not grant admin permissions.

After signing in, select **Account → Manage products** to test product management and demo order tracking. Test orders are visible to the admin only when the test payment is captured. The demo has no real delivery provider.

## Payment demonstration

Checkout uses Razorpay Test Mode only. Add an item, enter delivery details, choose **Continue to test checkout**, and use a test payment method from [Razorpay's test guide](https://razorpay.com/docs/payments/payment-gateway/quick-integration/integration-steps). No real payment is taken. Confirm the payment is captured in Razorpay's Test Mode dashboard and, when signed in, check **Account → My orders**. If the payment callback is interrupted, recovery requires the test-mode webhook described in README.md.

## Backend structure

- `routes/`: URL mapping and authorization middleware.
- `controllers/`: request validation and response handling.
- `models/`: MongoDB schemas and data access.
- `services/paymentGateway.js`: Razorpay client configuration.
- `tests/`: Node.js tests for authentication, authorization, order tracking, and test-payment verification.

Run the backend tests from `server` with `node --test tests/*.test.js`.
