import { useState } from "react"
import type { FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { authApi } from "@/services/authApi"

export function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<"request" | "reset">("request")
  const [email, setEmail] = useState("")
  const [otp, setOtp] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setLoading(true)
    setError("")
    try {
      if (step === "request") {
        setMessage(await authApi.forgotPassword(email))
        setStep("reset")
      } else {
        toast.success(await authApi.resetPassword({ email, otp, newPassword: password }))
        navigate("/login", { replace: true })
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "Request failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl place-items-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader><CardTitle>{step === "request" ? "Reset your password" : "Enter verification code"}</CardTitle><p className="text-sm text-muted-foreground">{step === "request" ? "Request a six-digit code using your account email." : message}</p></CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} disabled={step === "reset"} required /></div>
            {step === "reset" && <><div className="space-y-2"><Label htmlFor="otp">Six-digit code</Label><Input id="otp" inputMode="numeric" maxLength={6} value={otp} onChange={(event) => setOtp(event.target.value)} required /></div><div className="space-y-2"><Label htmlFor="newPassword">New password</Label><Input id="newPassword" type="password" minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} required /></div></>}
            <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700" disabled={loading}>{loading ? "Please wait..." : step === "request" ? "Send code" : "Reset password"}</Button>
            {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
          </form>
          <p className="mt-5 text-center text-sm"><Link to="/login" className="text-indigo-600 hover:underline">Back to login</Link></p>
        </CardContent>
      </Card>
    </div>
  )
}
