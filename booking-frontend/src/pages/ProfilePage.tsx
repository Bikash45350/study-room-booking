import { useEffect, useState } from "react"
import type { FormEvent } from "react"
import { toast } from "sonner"
import { BadgeCheck, KeyRound, MailCheck, UserRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useCurrentUser, useUpdateProfile } from "@/hooks/useAuth"
import { authApi } from "@/services/authApi"

export function ProfilePage() {
  const { data: user, refetch } = useCurrentUser()
  const updateProfile = useUpdateProfile()
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [studentId, setStudentId] = useState("")
  const [department, setDepartment] = useState("")
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [otp, setOtp] = useState("")

  useEffect(() => {
    if (!user) return
    setName(user.name)
    setPhone(user.phone)
    setStudentId(user.studentId || "")
    setDepartment(user.department || "")
  }, [user])

  if (!user) return null

  const saveProfile = (event: FormEvent) => {
    event.preventDefault()
    updateProfile.mutate({ name, phone, studentId, department })
  }

  const changePassword = async (event: FormEvent) => {
    event.preventDefault()
    try {
      toast.success(await authApi.changePassword({ currentPassword, newPassword }))
      setCurrentPassword("")
      setNewPassword("")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not change password")
    }
  }

  const sendCode = async () => {
    try { toast.success(await authApi.sendVerificationCode()) } catch (error) { toast.error(error instanceof Error ? error.message : "Could not send code") }
  }
  const verify = async () => {
    try { toast.success(await authApi.verifyEmail(otp)); await refetch() } catch (error) { toast.error(error instanceof Error ? error.message : "Could not verify email") }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-7"><h1 className="text-3xl font-bold tracking-tight">Profile settings</h1><p className="mt-2 text-muted-foreground">Manage your personal and account information.</p></div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card><CardHeader><CardTitle className="flex items-center gap-2"><UserRound className="size-5 text-indigo-600" />Personal information</CardTitle></CardHeader><CardContent><form onSubmit={saveProfile} className="space-y-4"><div className="space-y-2"><Label>Name</Label><Input value={name} onChange={(event) => setName(event.target.value)} required /></div><div className="space-y-2"><Label>Email</Label><Input value={user.email} disabled /></div><div className="space-y-2"><Label>Phone</Label><Input value={phone} onChange={(event) => setPhone(event.target.value)} required /></div>{user.role === "student" && <div className="space-y-2"><Label>Student ID</Label><Input value={studentId} onChange={(event) => setStudentId(event.target.value)} /></div>}<div className="space-y-2"><Label>Department</Label><Input value={department} onChange={(event) => setDepartment(event.target.value)} /></div><Button type="submit" className="bg-indigo-600 hover:bg-indigo-700" disabled={updateProfile.isPending}>Save changes</Button></form></CardContent></Card>
        <div className="space-y-6">
          <Card><CardHeader><CardTitle className="flex items-center gap-2"><MailCheck className="size-5 text-indigo-600" />Email verification</CardTitle></CardHeader><CardContent>{user.emailVerified ? <div className="flex items-center gap-2 text-emerald-600"><BadgeCheck className="size-5" />Your email is verified.</div> : <div className="space-y-3"><p className="text-sm text-muted-foreground">Verify your email to secure your account.</p><div className="flex gap-2"><Input value={otp} onChange={(event) => setOtp(event.target.value)} placeholder="Six-digit code" maxLength={6} /><Button variant="outline" onClick={verify}>Verify</Button></div><Button variant="link" className="h-auto p-0 text-indigo-600" onClick={sendCode}>Send verification code</Button></div>}</CardContent></Card>
          <Card><CardHeader><CardTitle className="flex items-center gap-2"><KeyRound className="size-5 text-indigo-600" />Change password</CardTitle></CardHeader><CardContent><form onSubmit={changePassword} className="space-y-4"><div className="space-y-2"><Label>Current password</Label><Input type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required /></div><div className="space-y-2"><Label>New password</Label><Input type="password" minLength={6} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required /></div><Button type="submit" variant="outline">Update password</Button></form></CardContent></Card>
        </div>
      </div>
    </div>
  )
}
