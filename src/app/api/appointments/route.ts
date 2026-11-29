import { NextResponse } from 'next/server'

const DOCTOR_LABELS: Record<string, string> = {
  'george-samir': 'Dr. George Samir',
  'david-waleed': 'Dr. David Waleed',
  'david-sarwat': 'Dr. David Sarwat',
}

const SERVICE_LABELS: Record<string, string> = {
  'physical-therapy': 'Physical Therapy',
  rehabilitation: 'Rehabilitation',
  'sports-injury': 'Sports Injury Recovery',
  'post-surgical': 'Post-Surgical Rehabilitation',
  'pain-management': 'Pain Management',
  posture: 'Posture & Alignment Therapy',
  other: 'Other / Not Sure',
}

const INJURY_LABELS: Record<string, string> = {
  'back-pain': 'Back / Neck Pain',
  knee: 'Knee Injury',
  shoulder: 'Shoulder Injury',
  sports: 'Sports Injury',
  'post-surgery': 'Post-Surgery Recovery',
  neurological: 'Neurological Condition',
  posture: 'Posture / Alignment',
  other: 'Other',
}

type AppointmentBody = Record<string, string>

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
}

function buildRows(data: AppointmentBody) {
  const rows: [string, string][] = [
    ['Name', `${data.firstName ?? ''} ${data.lastName ?? ''}`.trim()],
    ['Phone', data.phone],
    ['Email', data.email],
    ['Age', data.age || '—'],
    ['Doctor', DOCTOR_LABELS[data.doctor] ?? data.doctor ?? '—'],
    ['Service', SERVICE_LABELS[data.service] ?? data.service ?? '—'],
    ['Condition', INJURY_LABELS[data.injuryType] ?? data.injuryType ?? '—'],
    ['Preferred Date', data.preferredDate],
    ['Preferred Time', data.preferredTime || '—'],
    ['Notes', data.message || '—'],
  ]
  return rows.filter(([, value]) => value)
}

function renderEmail(rows: [string, string][], heading: string, intro: string) {
  const body = rows
    .map(
      ([label, value]) => `
      <tr>
        <td style="padding:10px 16px;border-bottom:1px solid #e5e7eb;color:#10466F;font-weight:600;width:170px;vertical-align:top">${escapeHtml(label)}</td>
        <td style="padding:10px 16px;border-bottom:1px solid #e5e7eb;color:#1f2937">${escapeHtml(value).replace(/\n/g, '<br/>')}</td>
      </tr>
    `
    )
    .join('')

  return `
<!doctype html>
<html><body style="margin:0;padding:24px;background:#f3f4f6;font-family:Segoe UI,Inter,Arial,sans-serif">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 12px rgba(16,70,111,.08)">
    <div style="background:#10466F;padding:28px 24px">
      <div style="color:#ffffff;font-size:20px;font-weight:700;letter-spacing:.5px">STEP ONE CLINICS</div>
      <div style="color:#20A6A2;font-size:13px;margin-top:4px">Every Recovery Starts With One Step</div>
    </div>
    <div style="padding:28px 24px">
      <h1 style="margin:0 0 8px;font-size:20px;color:#10466F">${escapeHtml(heading)}</h1>
      <p style="margin:0 0 20px;color:#4b5563;font-size:14px;line-height:1.6">${escapeHtml(intro)}</p>
      <table style="width:100%;border-collapse:collapse;font-size:14px">${body}</table>
    </div>
    <div style="padding:18px 24px;background:#f9fafb;color:#6b7280;font-size:12px;text-align:center">
      Al Azarita, Alexandria · +20 129 991 9376 · steponeclinics@gmail.com
    </div>
  </div>
</body></html>
  `
}

async function sendEmail(to: string, subject: string, html: string) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return false

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM ?? 'STEP ONE CLINICS <onboarding@resend.dev>',
      to: [to],
      reply_to: process.env.CLINIC_NOTIFICATION_EMAIL ?? 'steponeclinics@gmail.com',
      subject,
      html,
    }),
  })

  return res.ok
}

export async function POST(request: Request) {
  let data: AppointmentBody
  try {
    data = (await request.json()) as AppointmentBody
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  if (!data.firstName || !data.phone || !data.doctor || !data.service || !data.preferredDate) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const rows = buildRows(data)
  const clinicEmail = process.env.CLINIC_NOTIFICATION_EMAIL ?? 'steponeclinics@gmail.com'
  const doctorLabel = DOCTOR_LABELS[data.doctor] ?? data.doctor

  const notifications: Promise<boolean>[] = [
    sendEmail(
      clinicEmail,
      `New Appointment — ${data.firstName} ${data.lastName} with ${doctorLabel}`,
      renderEmail(
        rows,
        'New appointment request',
        `${data.firstName} ${data.lastName} requested an appointment with ${doctorLabel} on ${data.preferredDate}.`
      )
    ),
  ]

  if (data.email) {
    notifications.push(
      sendEmail(
        data.email,
        'Your appointment request — STEP ONE CLINICS',
        renderEmail(
          rows,
          `Thank you, ${data.firstName}!`,
          `We received your appointment request with ${doctorLabel} on ${data.preferredDate}. Our team will contact you to confirm the time.`
        )
      )
    )
  }

  const results = await Promise.allSettled(notifications)
  const delivered = results.some((r) => r.status === 'fulfilled' && r.value)

  return NextResponse.json({
    success: true,
    emailSent: delivered,
    configured: Boolean(process.env.RESEND_API_KEY),
  })
}
