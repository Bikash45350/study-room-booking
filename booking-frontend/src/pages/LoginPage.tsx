import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Link } from "react-router-dom"
import { BookOpenCheck, Lock, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLogin } from "@/hooks/useAuth"
import { loginSchema, type LoginFormValues } from "@/schemas/forms"

export function LoginPage() {
  const login = useLogin()
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  })

  return (
    <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl place-items-center px-4 py-12">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center">
          <span className="mx-auto mb-3 grid size-12 place-items-center rounded-2xl bg-indigo-600 text-white"><BookOpenCheck className="size-6" /></span>
          <CardTitle className="text-2xl">Welcome back</CardTitle>
          <p className="text-sm text-muted-foreground">Sign in to manage your study-room bookings.</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit((values) => login.mutate(values))} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative"><Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input id="email" type="email" autoComplete="email" className="pl-9" placeholder="you@example.com" {...form.register("email")} /></div>
              {form.formState.errors.email && <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>}
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between"><Label htmlFor="password">Password</Label><Link to="/forgot-password" className="text-xs font-medium text-indigo-600 hover:underline">Forgot password?</Link></div>
              <div className="relative"><Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input id="password" type="password" autoComplete="current-password" className="pl-9" {...form.register("password")} /></div>
              {form.formState.errors.password && <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>}
            </div>
            <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700" disabled={login.isPending}>{login.isPending ? "Signing in..." : "Sign in"}</Button>
            {login.isPending && <p className="text-sm text-muted-foreground" role="status">The demo can take about a minute to start after a pause.</p>}
            {login.error && <p className="text-sm text-destructive" role="alert">{login.error.message}</p>}
          </form>
          {import.meta.env.DEV && (
            <div className="mt-5 rounded-xl bg-muted p-3 text-xs text-muted-foreground">
              Demo student: <strong>methebikashstudent@studyspace.test</strong> / student123<br />
              Demo admin: <strong>methebikashadmin@studyspace.test</strong> / admin123
            </div>
          )}
          <p className="mt-6 text-center text-sm text-muted-foreground">New to StudySpace? <Link to="/register" className="font-medium text-indigo-600 hover:underline">Create an account</Link></p>
        </CardContent>
      </Card>
    </div>
  )
}
