import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"

export function NotFoundPage() {
  return (
    <div className="grid min-h-[60vh] place-items-center px-4 text-center">
      <div><p className="text-sm font-semibold text-indigo-600">404</p><h1 className="mt-2 text-4xl font-bold">Page not found</h1><p className="mt-3 text-muted-foreground">The page you requested does not exist.</p><Button asChild className="mt-6"><Link to="/">Return home</Link></Button></div>
    </div>
  )
}
