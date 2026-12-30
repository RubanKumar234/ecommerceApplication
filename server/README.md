# ShopHub

## Razorpay test checkout

The storefront uses Razorpay **Test Mode only**; no real payments or orders are processed. Create a Razorpay account, switch to Test Mode, and generate a Key ID and Key Secret in Account & Settings → API Keys. Enable automatic payment capture in the Razorpay dashboard so successful test payments can reach the captured status.

Create `server/.env` locally with your test credentials (replace the placeholders and never share the secret):

```env
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_test_key_secret
```

The server loads this file at startup. Restart it after changing the file. Environment variables already set in the shell take precedence. Alternatively, set the credentials in PowerShell before starting the server:

```powershell
$env:RAZORPAY_KEY_ID = 'rzp_test_your_key_id'
$env:RAZORPAY_KEY_SECRET = 'your_test_key_secret'
cd server
npm install
npm start
```

Start the client in another terminal with `cd client` and `npm install`, then `npm run dev`. Ensure the configured MongoDB instance contains the catalog; run `npm run seed:catalog` from `server` if needed. Open the cart and use Razorpay's documented test payment details. The test key ID must start with `rzp_test_`; live keys are rejected. Configure the same environment variables in your hosting provider when deploying the server. Never put the secret in frontend code or version control.

The server creates an order using catalog prices, verifies the checkout signature and fetches the payment status from Razorpay. A captured payment is recorded as paid; an authorized payment remains pending capture. Orders are saved in the `orders` MongoDB collection. Signed-in users can see orders placed while signed in; guest orders are not linked to an account. The cart is stored in this browser, so it survives refresh and sign-in but is not shared across devices.

### Demo order tracking

Signed-in customers can open **Account → My orders** and refresh their tracking status. Payment and delivery are separate: delivery tracking starts once payment is captured. An administrator can open **Account → Manage products → Order tracking** and advance paid orders through processing, shipped, and delivered. Each change is stored with a timestamp. These statuses are manually maintained demo data; no courier is connected and no real delivery is arranged. Existing paid orders without a delivery status appear as pending until updated.

### Payment recovery

For webhook recovery, set `RAZORPAY_WEBHOOK_SECRET` in the server environment to a separate secret you choose. In the Razorpay **Test Mode** dashboard, configure a webhook pointing to `https://YOUR_PUBLIC_BACKEND/payments/webhook` (or `/api/payments/webhook` if your public proxy strips `/api`) and subscribe to `payment.authorized`, `payment.captured`, and `order.paid`. The dashboard secret must match the server value. Restart the server after changing it. Razorpay must be able to reach the public HTTPS endpoint; localhost alone is not reachable. Webhook signatures are verified using the original request body and paid orders are not downgraded by late authorization events. Without this configuration, recovery is unavailable: check the test dashboard before retrying an uncertain payment.

### Administrator access

For a short-lived course-review account, use the setup in [REVIEW_GUIDE.md](REVIEW_GUIDE.md). It generates credentials once and expires the account after seven days; share the credentials privately.

New accounts are ordinary users. To grant admin access, a trusted database operator must set `isAdmin` to `true` on the intended existing user in the configured MongoDB database. For example, after connecting securely with `mongosh` and selecting the app database:

```javascript
db.users.updateOne({ email: 'admin@example.com' }, { $set: { isAdmin: true } })
```

Replace the example address with the exact account email. Sign out and back in after the change. The account menu then shows **Manage products**. Removing a product hides it from the catalog while retaining past order records.

See [Razorpay Standard Checkout integration](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps) for test methods and dashboard settings.
