# ecommerceApplication

Login credentials:

un: testuser@gmail.com
pw: 123456789

Test pay card razorpay:
- Card: 4100 2800 0000 1007
- Expiry: Any future month and year
- CVV: Any three digits

## Create temporary admin credentials

The login above is a customer account. To test the admin module, create a separate reviewer account:

1. Make sure the backend dependencies are installed and `server/.env` contains `MONGODB_URI` for the database you want to use.
2. Open a terminal in the `server` folder and run:

   ```bash
   npm run create:reviewer
   ```

3. Copy the generated email and password from the terminal. The password is displayed only once, and the account expires after 7 days.
4. Share the credentials privately with the reviewer; do not commit them to the repository.

The account is created in the database configured in `server/.env`. If local and deployed environments use the same database, the account can affect the deployed catalog. For the live demo, run the command on EC2 after deploying the current backend.

### How to use the admin module

1. Open the application and select **Account → Sign in**.
2. Sign in with the generated reviewer email and password.
3. Select **Account → Manage products** to add, edit, or remove catalog items.
4. Under **Order tracking**, advance paid demo orders through processing, shipped, and delivered.

Order tracking is updated manually for demonstration; there is no real delivery integration. See [the course review guide](server/REVIEW_GUIDE.md) for more details.
