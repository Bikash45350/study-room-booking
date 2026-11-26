# StudySpace API

Base URL: `http://localhost:4002/api`

## Authentication

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Create a student or administrator account |
| POST | `/auth/login` | Public | Sign in and receive a JWT |
| POST | `/auth/forgot-password` | Public | Email a password-reset OTP |
| POST | `/auth/reset-password` | Public | Reset password with OTP |
| GET | `/auth/me` | Authenticated | Return current user |
| PUT | `/auth/profile` | Authenticated | Update profile |
| POST | `/auth/change-password` | Authenticated | Change current password |
| POST | `/auth/send-email-verify-otp` | Authenticated | Send verification OTP |
| POST | `/auth/verify-email` | Authenticated | Verify email |

Use `Authorization: Bearer <token>` for protected routes.

## Study rooms

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/rooms` | Public | List and filter available rooms |
| GET | `/rooms/:id` | Public | Read a room |
| GET | `/rooms/admin` | Administrator | List rooms managed by current admin |
| POST | `/rooms` | Administrator | Create room, optionally with images |
| PUT | `/rooms/:id` | Administrator | Update room |
| POST | `/rooms/:id/images` | Administrator | Append images |
| DELETE | `/rooms/:id/images/:imageName` | Administrator | Remove one image |
| DELETE | `/rooms/:id` | Administrator | Delete room when no future active bookings exist |

Useful room query parameters: `search`, `building`, `roomType`, `capacity`, `minPrice`, `maxPrice`, `amenities`, `sort`, `page`, and `limit`.

## Bookings

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/bookings/availability/:roomId?date=YYYY-MM-DD` | Public | Return occupied periods for one date |
| POST | `/bookings` | Student | Create a pending booking request |
| GET | `/bookings/my` | Authenticated | List current user's bookings |
| GET | `/bookings/admin` | Administrator | List bookings for managed rooms |
| GET | `/bookings/:id` | Related student/admin | Read booking details |
| PATCH | `/bookings/:id/status` | Related student/admin | Confirm or cancel according to role rules |

## Dashboards

| Method | Endpoint | Access |
|---|---|---|
| GET | `/dashboard/admin/stats` | Administrator |
| GET | `/dashboard/admin/recent-bookings` | Administrator |
| GET | `/dashboard/student/stats` | Student |
