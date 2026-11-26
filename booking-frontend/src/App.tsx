import { Navigate, Route, Routes } from "react-router-dom"
import { ProtectedRoute } from "@/components/ProtectedRoute"
import { MainLayout } from "@/layouts/MainLayout"
import { AdminLayout } from "@/layouts/AdminLayout"
import { HomePage } from "@/pages/HomePage"
import { RoomListingPage } from "@/pages/RoomListingPage"
import { RoomDetailPage } from "@/pages/RoomDetailPage"
import { LoginPage } from "@/pages/LoginPage"
import { RegisterPage } from "@/pages/RegisterPage"
import { ForgotPasswordPage } from "@/pages/ForgotPasswordPage"
import { StudentDashboardPage } from "@/pages/StudentDashboardPage"
import { MyBookingsPage } from "@/pages/MyBookingsPage"
import { BookingDetailPage } from "@/pages/BookingDetailPage"
import { ProfilePage } from "@/pages/ProfilePage"
import { NotFoundPage } from "@/pages/NotFoundPage"
import { AdminDashboardPage } from "@/pages/admin/AdminDashboardPage"
import { AdminRoomsPage } from "@/pages/admin/AdminRoomsPage"
import { AdminRoomFormPage } from "@/pages/admin/AdminRoomFormPage"
import { AdminBookingsPage } from "@/pages/admin/AdminBookingsPage"
import { AdminBookingDetailPage } from "@/pages/admin/AdminBookingDetailPage"

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/rooms" element={<RoomListingPage />} />
        <Route path="/rooms/:id" element={<RoomDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/dashboard" element={<ProtectedRoute role="student"><StudentDashboardPage /></ProtectedRoute>} />
        <Route path="/bookings" element={<ProtectedRoute role="student"><MyBookingsPage /></ProtectedRoute>} />
        <Route path="/bookings/:id" element={<ProtectedRoute role="student"><BookingDetailPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/owner/*" element={<Navigate to="/admin" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route path="/admin" element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}>
        <Route index element={<AdminDashboardPage />} />
        <Route path="rooms" element={<AdminRoomsPage />} />
        <Route path="rooms/new" element={<AdminRoomFormPage />} />
        <Route path="rooms/:id/edit" element={<AdminRoomFormPage />} />
        <Route path="bookings" element={<AdminBookingsPage />} />
        <Route path="bookings/:id" element={<AdminBookingDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
