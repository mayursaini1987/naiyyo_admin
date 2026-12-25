# Naiyo Admin Portal

React + Vite admin interface connected to the Naiyo PHP API. Sign-in is restricted exclusively to accounts with the `admin` role.

## Run locally

Run `npm install`, then `npm run dev`.

To point local development at your XAMPP backend instead of the production server, run with:

```powershell
$env:VITE_API_BASE_URL="http://localhost:8080/naiyo_backend/api/"
npm run dev
```

## API connection

The default API base URL is `https://naiyyo.sainigirlshosteljbp.site/api/`. Override it at build or dev time with `VITE_API_BASE_URL`.

The portal integrates with:

- `GET /health` for API and database health
- `POST /auth/login` with `role: "admin"` and `POST /auth/logout`
- `GET /admin/overview` for live platform KPIs, revenue series, and operational queues
- `GET|POST|DELETE /admin/bookings` for appointment lifecycle and editing
- `GET|POST|DELETE /admin/studios` for studio management, verification, and booking availability toggles
- `GET|POST /admin/verification` & `GET /registration/media?scope=kyc` for Indian KYC review and approval/rejection
- `GET|POST|DELETE /admin/consumers` & `/admin/merchants` for user directory management
- `GET|POST|DELETE /admin/services` & `/admin/staff` for catalog and floor operations
- `GET|POST|DELETE /admin/staff-catalog` for role/designation options, with speciality categories sourced from `/service-catalog`
- `GET|POST /admin/payouts` for merchant withdrawal status management
- `GET|POST|DELETE /admin/memberships` & `/admin/plans` for subscriptions and plans
- `GET|POST|PUT|PATCH|DELETE /admin/offers` for global, area-targeted, or individual consumer offers
- `GET|POST|DELETE /admin/media` for studio banner, slider, and storefront assets
- `GET|POST|DELETE /admin/notifications` for platform alerts and broadcasting
- `GET /admin/otp-activity` for read-only masked OTP audit logs
- `GET /admin/registration-otps` for the temporary Registration OTPs screen (while SMTP is unconfigured)

The bearer token is kept in `sessionStorage` and attached to authenticated API requests. Signing out revokes it and clears local session storage.

## Backend SQL requirement

Before signing in as `admin`, apply `db_schema/migrate_add_admin_role.sql` (or `db_schema/schema.sql`) in `C:\dev\xampp\htdocs\naiyo_backend\db_schema\` so `users.role` and `notifications.role` include `'admin'` and an admin user exists in the database.
