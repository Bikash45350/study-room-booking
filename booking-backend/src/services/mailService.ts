import { getMailer, smtpConfigured } from "../config/mail";

interface SendMailParams {
  to: string;
  subject: string;
  html: string;
}

function mailtrapConfig() {
  const token = process.env.MAILTRAP_API_TOKEN?.trim();
  const sender = process.env.MAILTRAP_FROM_EMAIL?.trim();
  return token && sender ? { token, sender } : undefined;
}

export function mailConfigured(): boolean {
  return Boolean(mailtrapConfig()) || smtpConfigured();
}

export async function sendMail(params: SendMailParams): Promise<void> {
  const mailtrap = mailtrapConfig();
  if (mailtrap) {
    const response = await fetch("https://send.api.mailtrap.io/api/send", {
      method: "POST",
      headers: { Authorization: "Bearer " + mailtrap.token, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: { email: mailtrap.sender, name: "StudySpace" },
        to: [{ email: params.to }],
        subject: params.subject,
        html: params.html,
        text: stripHtml(params.html),
      }),
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    });
    await response.body?.cancel();
    if (!response.ok) throw new Error("Mailtrap rejected the email with status " + response.status);
    return;
  }

  const { transporter, from } = getMailer();
  await transporter.sendMail({ from, to: params.to, subject: params.subject, html: params.html });
}

function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6])>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+\n/g, "\n")
    .trim();
}

function shell(title: string, body: string): string {
  return `
    <div style="font-family:Arial,sans-serif;background:#f5f7fb;padding:28px;color:#172033">
      <div style="max-width:620px;margin:auto;background:#fff;border:1px solid #e5e7eb;border-radius:14px;overflow:hidden">
        <div style="background:#4338ca;color:#fff;padding:20px 24px">
          <h1 style="font-size:22px;margin:0">StudySpace</h1>
        </div>
        <div style="padding:24px">
          <h2 style="font-size:19px;margin:0 0 14px">${escape(title)}</h2>
          ${body}
        </div>
      </div>
    </div>`;
}

export function otpEmail(params: {
  name: string;
  code: string;
  purpose: "password_reset" | "email_verify";
  expiresInMinutes: number;
}): { subject: string; html: string } {
  const action = params.purpose === "password_reset" ? "reset your password" : "verify your email";
  return {
    subject: params.purpose === "password_reset" ? "StudySpace password reset code" : "StudySpace email verification code",
    html: shell(
      "Your verification code",
      `<p>Hello ${escape(params.name)},</p>
       <p>Use this code to ${action}:</p>
       <div style="font-size:30px;letter-spacing:8px;font-weight:700;padding:16px 0;color:#4338ca">${escape(params.code)}</div>
       <p>This code expires in ${params.expiresInMinutes} minutes.</p>
       <p style="color:#6b7280;font-size:13px">Ignore this message if you did not request the code.</p>`
    ),
  };
}

export function newBookingAdminEmail(params: {
  adminName: string;
  studentName: string;
  studentEmail: string;
  roomTitle: string;
  startTime: Date;
  endTime: Date;
  attendees: number;
  purpose: string;
}): { subject: string; html: string } {
  return {
    subject: `New study-room request: ${params.roomTitle}`,
    html: shell(
      "New booking request",
      `<p>Hello ${escape(params.adminName)},</p>
       <p><strong>${escape(params.studentName)}</strong> (${escape(params.studentEmail)}) requested <strong>${escape(params.roomTitle)}</strong>.</p>
       <ul>
         <li>Start: ${escape(params.startTime.toLocaleString())}</li>
         <li>End: ${escape(params.endTime.toLocaleString())}</li>
         <li>Attendees: ${params.attendees}</li>
         <li>Purpose: ${escape(params.purpose)}</li>
       </ul>
       <p>Open the Admin Portal to confirm or cancel the request.</p>`
    ),
  };
}

export function bookingStatusStudentEmail(params: {
  studentName: string;
  roomTitle: string;
  status: "confirmed" | "cancelled" | "completed";
  startTime: Date;
  endTime: Date;
}): { subject: string; html: string } {
  return {
    subject: `Your StudySpace booking was ${params.status}`,
    html: shell(
      `Booking ${params.status}`,
      `<p>Hello ${escape(params.studentName)},</p>
       <p>Your booking for <strong>${escape(params.roomTitle)}</strong> has been <strong>${params.status}</strong>.</p>
       <p>${escape(params.startTime.toLocaleString())} – ${escape(params.endTime.toLocaleString())}</p>`
    ),
  };
}

export function bookingPaymentReceivedStudentEmail(params: {
  studentName: string;
  roomTitle: string;
  startTime: Date;
  endTime: Date;
  totalPrice: number;
  transactionId: string;
}): { subject: string; html: string } {
  return {
    subject: `eSewa payment received for ${params.roomTitle}`,
    html: shell(
      "Payment received",
      `<p>Hello ${escape(params.studentName)},</p>
       <p>We received your eSewa payment of <strong>Rs ${params.totalPrice}</strong> for <strong>${escape(params.roomTitle)}</strong>.</p>
       <p>${escape(params.startTime.toLocaleString())} – ${escape(params.endTime.toLocaleString())}</p>
       <p>Transaction reference: <strong>${escape(params.transactionId)}</strong></p>
       <p>Your request is still waiting for administrator confirmation.</p>`
    ),
  };
}

export function bookingPaymentReceivedAdminEmail(params: {
  adminName: string;
  studentName: string;
  roomTitle: string;
  totalPrice: number;
  transactionId: string;
}): { subject: string; html: string } {
  return {
    subject: `eSewa payment completed: ${params.roomTitle}`,
    html: shell(
      "Student payment completed",
      `<p>Hello ${escape(params.adminName)},</p>
       <p><strong>${escape(params.studentName)}</strong> paid <strong>Rs ${params.totalPrice}</strong> through eSewa for <strong>${escape(params.roomTitle)}</strong>.</p>
       <p>Transaction reference: <strong>${escape(params.transactionId)}</strong></p>
       <p>Open the Admin Portal to review and confirm the booking request.</p>`
    ),
  };
}
