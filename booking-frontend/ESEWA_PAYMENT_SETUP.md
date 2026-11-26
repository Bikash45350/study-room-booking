# StudySpace eSewa payment setup

The patch follows the eSewa ePay v2 form-redirect flow used in `bookmyroom_app.zip`.

## Backend `.env`

Add these values to `booking-backend/.env`:

```env
ESEWA_MERCHANT_ID=EPAYTEST
ESEWA_SECRET_KEY=8gBm/:&EnhH.1/q
ESEWA_TEST_MODE=true
SERVER_BASE_URL=http://localhost:4002
```

The values above are sandbox values for local testing. Do not place production merchant secrets in the frontend.

The eSewa ID, password, MPIN and SDK OAuth credentials from the test-credential sheet are not application configuration for this ePay v2 redirect integration. A tester enters the eSewa test-user credentials only on eSewa's hosted payment page after the application redirects there. Keep those values out of the frontend and backend source code.

## Flow

1. Student selects `eSewa` in the booking form.
2. StudySpace creates the booking as `pending`.
3. The frontend requests a signed eSewa payload from the backend.
4. A hidden form redirects the browser to eSewa.
5. eSewa returns to the backend callback.
6. The backend verifies the transaction with eSewa and stores `paymentStatus: paid`.
7. The booking remains `pending` until the administrator confirms it.

## Start the project

```bash
cd booking-backend
npm run build
npm run dev
```

```bash
cd booking-frontend
npm run build
npm run dev -- --open
```
