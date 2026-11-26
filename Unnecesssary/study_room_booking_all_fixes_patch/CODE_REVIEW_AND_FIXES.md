# StudySpace Code Review and Fixes

This review is based on the latest complete StudySpace project supplied in the conversation and the `BookingCard.tsx` and `AdminBookingDetailPage.tsx` code pasted afterward.

## Main cause of `/admin/bookings` crashing

The admin bookings API populated a room with only:

```ts
"title building roomNumber roomType"
```

However, `BookingCard` renders `RoomVisual`, and `RoomVisual` obtains an image through `roomImageUrl`. The original image helper accessed:

```ts
room.images[index]
```

Because `images` was absent from the admin API response, the page could crash while rendering the first booking.

### Fixed in

- `booking-backend/src/controllers/bookingController.ts`
- `booking-frontend/src/components/rooms/RoomVisual.tsx`
- `booking-frontend/src/lib/format.ts`
- `booking-frontend/src/types/index.ts`

The backend now populates the room fields used by the booking cards, including `images`. The frontend also treats missing/deleted rooms and missing image arrays safely.

## Functional fixes

### 1. Admin booking list and confirmation

Files:

- `booking-frontend/src/components/bookings/BookingCard.tsx`
- `booking-frontend/src/pages/admin/AdminBookingsPage.tsx`
- `booking-frontend/src/pages/admin/AdminBookingDetailPage.tsx`
- `booking-frontend/src/hooks/useBookings.ts`
- `booking-backend/src/controllers/bookingController.ts`

Changes:

- Added a green **Confirm booking** button to pending admin booking cards.
- Corrected the detail link to use the calculated student/admin path.
- Added visible API error states and retry buttons.
- Added pending text (`Confirming...`) and safe async error handling.
- Refreshes every booking query after confirmation/cancellation.
- Prevents confirming cancelled, completed, already-confirmed, or already-started bookings.
- Returns useful backend errors and logs the real failure.

### 2. Missing room/image crash protection

Files:

- `booking-frontend/src/components/rooms/RoomVisual.tsx`
- `booking-frontend/src/lib/format.ts`
- `booking-frontend/src/components/bookings/BookingCard.tsx`
- `booking-frontend/src/pages/BookingDetailPage.tsx`
- `booking-frontend/src/pages/admin/AdminBookingDetailPage.tsx`
- `booking-frontend/src/types/index.ts`

Changes:

- `Booking.room` and `Booking.student` can now be `null` when a referenced record has been removed.
- Room cards show a fallback instead of crashing.
- Broken uploaded image URLs fall back to a room icon.
- Image filenames are URL-encoded.
- Invalid date values are handled safely.

### 3. Room deletion consistency

File:

- `booking-backend/src/controllers/roomController.ts`

Changes:

- A room with a future pending or confirmed booking cannot be deleted.
- When permanent deletion is allowed, related old/cancelled booking records are removed with the room so booking pages do not keep broken references.
- Uploaded images are removed from disk.

### 4. Room creation and editing

Files:

- `booking-backend/src/controllers/roomController.ts`
- `booking-backend/src/validators/room.validator.ts`
- `booking-frontend/src/pages/admin/AdminRoomFormPage.tsx`

Changes:

- Correctly converts the FormData value `"false"` to boolean `false` for `isAvailable`.
- Validates that closing time is after opening time.
- Limits each room to five images in total, not merely five per upload request.
- Shows the number of remaining image slots in the admin form.
- Removes newly uploaded files when validation or database saving fails.

### 5. Booking schedule validation

Files:

- `booking-backend/src/controllers/bookingController.ts`
- `booking-backend/src/validators/booking.validator.ts`
- `booking-frontend/src/components/bookings/BookingForm.tsx`
- `booking-frontend/src/services/bookingApi.ts`
- `booking-frontend/src/types/index.ts`

Changes:

- Enforces future start time.
- Enforces end time after start time.
- Enforces maximum booking duration of six hours.
- Enforces room capacity.
- Enforces same-day booking.
- Enforces room opening and closing hours.
- Enforces the room's 30/60/90/120-minute slot interval.
- Sends the browser timezone offset so availability is calculated for the selected local calendar date.
- Blocks bookings for unavailable rooms.

### 6. Authentication and role consistency

Files:

- `booking-backend/src/middleware/auth.ts`
- `booking-backend/src/controllers/authController.ts`

Changes:

- Authentication now verifies the token and reads the user's current role from MongoDB.
- This prevents an old JWT role from blocking admin actions after the database role changes.
- Registration normalizes the default role before deciding whether to save `studentId`.

### 7. Dashboard runtime error

File:

- `booking-backend/src/controllers/dashboardController.ts`

Change:

- Added the missing `mongoose` import required by `new mongoose.Types.ObjectId(...)` in student statistics.

### 8. Uploaded-file cleanup

Files:

- `booking-backend/src/middleware/validate.ts`
- `booking-backend/src/index.ts`
- `booking-backend/src/controllers/roomController.ts`

Changes:

- Invalid room forms no longer leave orphaned files in `uploads/study-rooms`.
- Multer file-size, count, and file-type failures clean up files already written during the request.

## Files changed

### Backend

1. `booking-backend/src/controllers/authController.ts`
2. `booking-backend/src/controllers/bookingController.ts`
3. `booking-backend/src/controllers/dashboardController.ts`
4. `booking-backend/src/controllers/roomController.ts`
5. `booking-backend/src/index.ts`
6. `booking-backend/src/middleware/auth.ts`
7. `booking-backend/src/middleware/validate.ts`
8. `booking-backend/src/validators/booking.validator.ts`
9. `booking-backend/src/validators/room.validator.ts`

### Frontend

1. `booking-frontend/src/components/bookings/BookingCard.tsx`
2. `booking-frontend/src/components/bookings/BookingForm.tsx`
3. `booking-frontend/src/components/rooms/RoomVisual.tsx`
4. `booking-frontend/src/hooks/useBookings.ts`
5. `booking-frontend/src/lib/format.ts`
6. `booking-frontend/src/pages/BookingDetailPage.tsx`
7. `booking-frontend/src/pages/admin/AdminBookingDetailPage.tsx`
8. `booking-frontend/src/pages/admin/AdminBookingsPage.tsx`
9. `booking-frontend/src/pages/admin/AdminDashboardPage.tsx`
10. `booking-frontend/src/pages/admin/AdminRoomFormPage.tsx`
11. `booking-frontend/src/services/bookingApi.ts`
12. `booking-frontend/src/types/index.ts`

## Verification performed

Every `.ts` and `.tsx` file in the corrected project passed a TypeScript syntax/transpilation check. A complete dependency-aware `npm run build` could not be executed in the isolated review environment because the project dependencies were not available there. Run the backend and frontend build commands locally after applying the patch.
