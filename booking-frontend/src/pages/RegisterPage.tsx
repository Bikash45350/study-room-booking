import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Link } from "react-router-dom"
import { BookOpenCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useRegister } from "@/hooks/useAuth"
import { registerSchema, type RegisterFormValues } from "@/schemas/forms"

export function RegisterPage() {
  const registerUser = useRegister()
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      phone: "",
      role: "student",
      studentId: "",
      department: "",
    },
  })
  const role = form.watch("role")

  return (
    <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl place-items-center px-4 py-12">
      <Card className="w-full max-w-xl shadow-xl">
        <CardHeader className="text-center">
          <span className="mx-auto mb-3 grid size-12 place-items-center rounded-2xl bg-indigo-600 text-white"><BookOpenCheck className="size-6" /></span>
          <CardTitle className="text-2xl">Create your StudySpace account</CardTitle>
          <p className="text-sm text-muted-foreground">Students reserve rooms. Administrators manage rooms and requests.</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit((values) => registerUser.mutate(values))} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2"><Label htmlFor="name">Full name</Label><Input id="name" {...form.register("name")} />{form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}</div>
            <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" {...form.register("email")} />{form.formState.errors.email && <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>}</div>
            <div className="space-y-2"><Label htmlFor="phone">Phone</Label><Input id="phone" {...form.register("phone")} />{form.formState.errors.phone && <p className="text-xs text-destructive">{form.formState.errors.phone.message}</p>}</div>
            <div className="space-y-2"><Label htmlFor="password">Password</Label><Input id="password" type="password" {...form.register("password")} />{form.formState.errors.password && <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>}</div>
            <div className="space-y-2">
              <Label>Account type</Label>
              <Select value={role} onValueChange={(value: "student" | "admin") => form.setValue("role", value)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="student">Student</SelectItem><SelectItem value="admin">Administrator</SelectItem></SelectContent>
              </Select>
            </div>
            {role === "student" && <div className="space-y-2"><Label htmlFor="studentId">Student ID</Label><Input id="studentId" placeholder="Optional" {...form.register("studentId")} /></div>}
            <div className={`space-y-2 ${role === "admin" ? "sm:col-span-2" : ""}`}><Label htmlFor="department">Department</Label><Input id="department" placeholder="Computer Science, Library Services..." {...form.register("department")} /></div>
            <Button type="submit" className="mt-2 bg-indigo-600 hover:bg-indigo-700 sm:col-span-2" disabled={registerUser.isPending}>{registerUser.isPending ? "Creating account..." : "Create account"}</Button>
            {registerUser.isPending && <p className="text-sm text-muted-foreground sm:col-span-2" role="status">The demo can take about a minute to start after a pause.</p>}
            {registerUser.error && <p className="text-sm text-destructive sm:col-span-2" role="alert">{registerUser.error.message}</p>}
          </form>
          <p className="mt-6 text-center text-sm text-muted-foreground">Already have an account? <Link to="/login" className="font-medium text-indigo-600 hover:underline">Sign in</Link></p>
        </CardContent>
      </Card>
    </div>
  )
}
