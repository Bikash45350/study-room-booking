import { NavLink, Outlet } from "react-router-dom"
import { BookOpenCheck, CalendarCheck2, DoorOpen, LayoutDashboard, UserRound } from "lucide-react"
import { Navbar } from "@/components/Navbar"

const links = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/rooms", label: "Study Rooms", icon: DoorOpen },
  { to: "/admin/bookings", label: "Booking Requests", icon: CalendarCheck2 },
  { to: "/profile", label: "Profile", icon: UserRound },
]

export function AdminLayout() {
  return (
    <div className="min-h-screen bg-muted/25">
      <Navbar />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[230px_1fr] sm:px-6 lg:px-8">
        <aside className="h-fit rounded-2xl border bg-card p-3 shadow-sm">
          <div className="mb-3 flex items-center gap-2 px-3 py-2 text-sm font-semibold">
            <BookOpenCheck className="size-4 text-indigo-600" /> Admin Portal
          </div>
          <nav className="space-y-1">
            {links.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive ? "bg-indigo-600 text-white" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`
                }
              >
                <Icon className="size-4" />{label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <main className="min-w-0"><Outlet /></main>
      </div>
    </div>
  )
}
