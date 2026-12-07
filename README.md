# StudySpace — Study Room Booking System

StudySpace is a full-stack study-room reservation application created from the same architecture and library choices as the provided BookMyRoom project. It supports student accounts, room discovery, time-based reservations, conflict prevention, email notifications, and an administrator dashboard.

## Technology stack

### Frontend
- React 19 + TypeScript + Vite
- Tailwind CSS 4
- shadcn/ui components
- React Router
- TanStack Query
- React Hook Form + Zod
- Axios and Sonner

### Backend
- Node.js + Express 5 + TypeScript
- MongoDB + Mongoose
- JWT authentication + bcrypt
- express-validator
- Multer image upload
- Nodemailer email notifications
- node-cron booking maintenance

## Main features

### Students
- Register, sign in, reset password, verify email, and edit profile
- Search/filter study rooms by building, type, price, capacity, and amenities
- Review room details, schedules, rules, and existing reservations
- Make hourly bookings with automatic price calculation
- Prevent room conflicts and overlapping student bookings
- View, filter, and cancel eligible bookings
- View personal booking statistics

### Administrators
- Add, update, activate/deactivate, and delete study rooms
- Upload and remove room images
- Review pending, confirmed, cancelled, and completed reservations
- Confirm or cancel reservation requests
- View room, booking, student, usage-hour, and revenue statistics
- Receive new-booking email notifications

## Project structure

```text
study_room_booking/
├── booking-backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── types/
│   │   └── validators/
│   └── uploads/study-rooms/
└── booking-frontend/
    └── src/
        ├── components/
        ├── hooks/
        ├── layouts/
        ├── pages/
        ├── schemas/
        ├── services/
        └── types/
```

## Installation

### 1. Backend

```bash
cd booking-backend
cp .env.example .env
npm install
npm run dev
```

Configure `MONGODB_URI`, `JWT_SECRET`, and the optional SMTP settings in `.env`.
The backend runs at `http://localhost:4001` by default.

### 2. Frontend

```bash
cd booking-frontend
cp .env.example .env
npm install
npm run dev
```

The frontend runs at `http://localhost:3002` by default.

## Optional demo data

After configuring MongoDB, run:

```bash
cd booking-backend
npm run seed
```

Demo accounts:

```text
Administrator: admin@studyspace.test / admin123
Student:       student@studyspace.test / student123
```

Change these passwords before using the application outside local development.

## Important environment variables

### Backend

```env
PORT=4001
CLIENT_URL=http://localhost:3002
MONGODB_URI=mongodb://127.0.0.1:27017/studyspace
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
USE_PUBLIC_DNS=false
```

SMTP variables are optional until an email-related feature is used.

### Frontend

```env
VITE_API_URL=http://localhost:4001/api
```

## Booking rules implemented

- Start time must be in the future.
- End time must be later than start time.
- A reservation may not exceed six hours.
- Attendee count may not exceed room capacity.
- A room cannot have overlapping pending or confirmed reservations.
- A student cannot hold overlapping pending or confirmed reservations.
- Students may cancel their own pending reservations.
- Administrators may confirm or cancel reservations for rooms they manage.
- Scheduled jobs mark finished confirmed bookings as completed and expired pending requests as cancelled.

## Verify overlapping bookings locally

Start the app with a local MongoDB database. Use two student accounts, two available rooms, and a future date with no existing reservations for those rooms or students during the test window. Choose free rooms so the check does not require payment.

Send the requests below to `POST /api/bookings` in order, using the bearer token of the student making each request. For each JSON body, set `room` to the room ID, `startTime` and `endTime` to ISO 8601 timestamps, `attendees` to `1`, `purpose` to `Study session`, and `paymentMethod` to `cod`. Leave Student A’s first booking pending.

| Step | Request | Expected result |
| --- | --- | --- |
| 1 | Student A books Room A from 10:00 to 11:00. | `201 Created`. The booking is pending. |
| 2 | Student B requests Room A from 10:30 to 11:30. | `409 Conflict`. `This room is already reserved for the selected time` |
| 3 | Student A requests Room B from 10:30 to 11:30. | `409 Conflict`. `You already have another booking during this time` |
| 4 | Student B books Room A from 11:00 to 12:00. | `201 Created`. Adjacent bookings do not overlap. |

Check **My Bookings** for both accounts. Each student should have one new booking. The two rejected requests should not appear.

## Security note

The generated project excludes the original `.env` and `.git` directories. Never commit real database credentials, SMTP passwords, or JWT secrets.
