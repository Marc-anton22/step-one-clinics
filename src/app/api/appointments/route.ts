import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession, canBookService } from '@/lib/auth'

export const dynamic = 'force-dynamic'

const DOCTOR_LABELS: Record<string, string> = {
  'george-samir': 'Dr. George Samir',
  'david-waleed': 'Dr. David Waleed',
  'david-sarwat': 'Dr. David Sarwat',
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

function renderEmail(patientName: string, doctorName: string, serviceName: string, date: string, time: string, paymentInstructions: string) {
  return `
<!doctype html>
<html><body style="margin:0;padding:24px;background:#f3f4f6;font-family:Segoe UI,Inter,Arial,sans-serif">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 12px rgba(16,70,111,.08)">
    <div style="background:#10466F;padding:28px 24px">
      <div style="color:#ffffff;font-size:20px;font-weight:700;letter-spacing:.5px">STEP ONE CLINICS</div>
      <div style="color:#20A6A2;font-size:13px;margin-top:4px">Every Recovery Starts With One Step</div>
    </div>
    <div style="padding:28px 24px">
      <h1 style="margin:0 0 8px;font-size:20px;color:#10466F">New Appointment Request</h1>
      <p style="margin:0 0 20px;color:#4b5563;font-size:14px;line-height:1.6">${patientName} requested ${serviceName} with ${doctorName} on ${date} at ${time}.</p>
      <div style="background:#fef3c7;border:1px solid #f59e0b;border-radius:8px;padding:16px;margin:16px 0;color:#92400e">
        <strong>تعليمات الدفع:</strong><br/>
        ${paymentInstructions}
      </div>
    </div>
    <div style="padding:18px 24px;background:#f9fafb;color:#6b7280;font-size:12px;text-align:center">
      Al Azarita, Alexandria · +20 129 991 9376 · steponeclinics@gmail.com
    </div>
  </div>
</body></html>
  `
}

export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const patientId = searchParams.get('patientId') || session.id

    // Doctors can see their appointments, patients see their own
    const where = session.role === 'DOCTOR'
      ? { doctorId: session.id }
      : { patientId }

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        service: true,
        patient: { select: { id: true, name: true, email: true, phone: true } },
        doctor: { select: { id: true, name: true } },
      },
      orderBy: { preferredDate: 'desc' }
    })

    return NextResponse.json({ appointments })
  } catch (error) {
    console.error('Get appointments error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch appointments' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { serviceId, doctorId, preferredDate, preferredTime, notes } = body

    if (!serviceId || !doctorId || !preferredDate || !preferredTime) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Get service details
    const service = await prisma.service.findUnique({
      where: { id: serviceId }
    })

    if (!service) {
      return NextResponse.json(
        { error: 'Service not found' },
        { status: 404 }
      )
    }

    // Check if patient can book this service (consultation requirement)
    const bookingCheck = await canBookService(session.id, service.type)
    if (!bookingCheck.allowed) {
      return NextResponse.json(
        { error: bookingCheck.reason },
        { status: 400 }
      )
    }

    // Check availability (doctor + date + time)
    const existingAppointment = await prisma.appointment.findFirst({
      where: {
        doctorId,
        preferredDate: new Date(preferredDate),
        preferredTime,
        status: { in: ['PENDING', 'CONFIRMED'] }
      }
    })

    if (existingAppointment) {
      return NextResponse.json(
        {
          error: 'This time slot is already booked',
          code: 'DOUBLE_BOOKING'
        },
        { status: 409 }
      )
    }

    // Get doctor info
    const doctor = await prisma.user.findUnique({
      where: { id: doctorId },
      select: { name: true }
    })

    // Create appointment
    const appointment = await prisma.appointment.create({
      data: {
        patientId: session.id,
        doctorId,
        serviceId,
        preferredDate: new Date(preferredDate),
        preferredTime,
        notes,
        status: 'PENDING',
        paymentStatus: false,
        paymentMethod: 'clinic',
      },
      include: {
        service: true,
        doctor: { select: { id: true, name: true } },
      }
    })

    // Get payment instructions from settings
    const paymentSetting = await prisma.clinicSettings.findUnique({
      where: { key: 'payment_instructions' }
    })
    const paymentInstructions = paymentSetting?.value || 'برجاء التواصل معنا علي رقم 01299919376 لدفع المبلغ لاتمام عمليه الحجز'

    // Send notification emails
    const clinicEmail = process.env.CLINIC_NOTIFICATION_EMAIL ?? 'steponeclinics@gmail.com'
    const patientEmail = session.email

    const notifications: Promise<boolean>[] = [
      sendEmail(
        clinicEmail,
        `New Appointment — ${session.name} with ${doctor?.name}`,
        renderEmail(session.name, doctor?.name || '', service.nameAr, preferredDate, preferredTime, paymentInstructions)
      ),
    ]

    if (patientEmail) {
      notifications.push(
        sendEmail(
          patientEmail,
          'Your appointment request — STEP ONE CLINICS',
          renderEmail(session.name, doctor?.name || '', service.nameAr, preferredDate, preferredTime, paymentInstructions)
        )
      )
    }

    await Promise.allSettled(notifications)

    return NextResponse.json({
      success: true,
      appointment: {
        id: appointment.id,
        serviceName: service.nameAr,
        doctorName: doctor?.name,
        preferredDate,
        preferredTime,
        price: service.price,
        status: appointment.status,
      },
      patientId: session.id
    })
  } catch (error) {
    console.error('Create appointment error:', error)
    return NextResponse.json(
      { error: 'Failed to create appointment' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { appointmentId, action, newDate, newTime, newDoctorId } = body

    if (!appointmentId || !action) {
      return NextResponse.json(
        { error: 'Appointment ID and action are required' },
        { status: 400 }
      )
    }

    // Find the appointment
    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: { service: true, doctor: true, patient: true }
    })

    if (!appointment) {
      return NextResponse.json({ error: 'Appointment not found' }, { status: 404 })
    }

    // Check permissions
    const isOwner = appointment.patientId === session.id
    const isDoctor = appointment.doctorId === session.id
    const isAdmin = session.role === 'ADMIN'

    if (!isOwner && !isDoctor && !isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    let updatedAppointment

    switch (action) {
      case 'cancel':
        // Patients can cancel up to 2 hours before
        // Doctors/Admins can cancel anytime
        if (isOwner) {
          const appointmentDate = new Date(appointment.preferredDate)
          const now = new Date()
          const hoursDiff = (appointmentDate.getTime() - now.getTime()) / (1000 * 60 * 60)

          if (hoursDiff < 2) {
            return NextResponse.json(
              { error: 'لا يمكن الإلغاء قبل أقل من ساعتان من الموعد' },
              { status: 400 }
            )
          }
        }
        updatedAppointment = await prisma.appointment.update({
          where: { id: appointmentId },
          data: { status: 'CANCELLED' },
          include: { service: true, doctor: true, patient: true }
        })
        break

      case 'confirm':
        // Only doctors/admins can confirm
        if (!isDoctor && !isAdmin) {
          return NextResponse.json({ error: 'Only doctors can confirm appointments' }, { status: 403 })
        }
        updatedAppointment = await prisma.appointment.update({
          where: { id: appointmentId },
          data: { status: 'CONFIRMED' },
          include: { service: true, doctor: true, patient: true }
        })
        break

      case 'reschedule':
        // Patients/Doctors can reschedule
        if (!newDate || !newTime) {
          return NextResponse.json(
            { error: 'New date and time are required for rescheduling' },
            { status: 400 }
          )
        }

        // Check availability for new slot
        const targetDoctorId = newDoctorId || appointment.doctorId
        const existingAppointment = await prisma.appointment.findFirst({
          where: {
            doctorId: targetDoctorId,
            preferredDate: new Date(newDate),
            preferredTime: newTime,
            status: { in: ['PENDING', 'CONFIRMED'] },
            NOT: { id: appointmentId }
          }
        })

        if (existingAppointment) {
          return NextResponse.json(
            { error: 'هذا الموعد محجوز بالفعل، اختر وقتاً آخر' },
            { status: 409 }
          )
        }

        updatedAppointment = await prisma.appointment.update({
          where: { id: appointmentId },
          data: {
            preferredDate: new Date(newDate),
            preferredTime: newTime,
            doctorId: targetDoctorId,
            status: 'PENDING', // Reset to pending when rescheduled
          },
          include: { service: true, doctor: true, patient: true }
        })
        break

      case 'complete':
        // Only doctors/admins can mark as complete
        if (!isDoctor && !isAdmin) {
          return NextResponse.json({ error: 'Only doctors can mark appointments as complete' }, { status: 403 })
        }
        updatedAppointment = await prisma.appointment.update({
          where: { id: appointmentId },
          data: { status: 'COMPLETED' },
          include: { service: true, doctor: true, patient: true }
        })
        break

      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    }

    // Send notification
    const paymentSetting = await prisma.clinicSettings.findUnique({
      where: { key: 'payment_instructions' }
    })
    const paymentInstructions = paymentSetting?.value || 'برجاء التواصل معنا علي رقم 01299919376 لدفع المبلغ لاتمام عمليه الحجز'

    const actionLabels: Record<string, string> = {
      cancel: 'تم إلغاء الموعد',
      confirm: 'تم تأكيد الموعد',
      reschedule: 'تم إعادة جدولة الموعد',
      complete: 'تم إكمال الموعد'
    }

    const notifications: Promise<boolean>[] = [
      sendEmail(
        process.env.CLINIC_NOTIFICATION_EMAIL ?? 'steponeclinics@gmail.com',
        `${actionLabels[action]} — ${appointment.patient.name}`,
        renderEmail(
          appointment.patient.name,
          appointment.doctor.name,
          appointment.service.nameAr,
          updatedAppointment.preferredDate.toISOString().split('T')[0],
          updatedAppointment.preferredTime,
          paymentInstructions
        )
      ),
    ]

    if (appointment.patient.email) {
      notifications.push(
        sendEmail(
          appointment.patient.email,
          `${actionLabels[action]} — STEP ONE CLINICS`,
          renderEmail(
            appointment.patient.name,
            appointment.doctor.name,
            appointment.service.nameAr,
            updatedAppointment.preferredDate.toISOString().split('T')[0],
            updatedAppointment.preferredTime,
            paymentInstructions
          )
        )
      )
    }

    await Promise.allSettled(notifications)

    return NextResponse.json({
      success: true,
      appointment: {
        id: updatedAppointment.id,
        serviceName: updatedAppointment.service.nameAr,
        doctorName: updatedAppointment.doctor.name,
        preferredDate: updatedAppointment.preferredDate.toISOString().split('T')[0],
        preferredTime: updatedAppointment.preferredTime,
        status: updatedAppointment.status,
      }
    })
  } catch (error) {
    console.error('Update appointment error:', error)
    return NextResponse.json(
      { error: 'Failed to update appointment' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const appointmentId = searchParams.get('id')

    if (!appointmentId) {
      return NextResponse.json({ error: 'Appointment ID is required' }, { status: 400 })
    }

    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: { patient: true, doctor: true, service: true }
    })

    if (!appointment) {
      return NextResponse.json({ error: 'Appointment not found' }, { status: 404 })
    }

    // Only admins can hard delete, others cancel
    if (session.role === 'ADMIN') {
      await prisma.appointment.delete({ where: { id: appointmentId } })
      return NextResponse.json({ success: true, message: 'Appointment deleted' })
    } else {
      // Cancel instead of delete
      const cancelled = await prisma.appointment.update({
        where: { id: appointmentId },
        data: { status: 'CANCELLED' },
        include: { service: true, doctor: true, patient: true }
      })
      return NextResponse.json({
        success: true,
        message: 'Appointment cancelled',
        appointment: {
          id: cancelled.id,
          status: cancelled.status
        }
      })
    }
  } catch (error) {
    console.error('Delete appointment error:', error)
    return NextResponse.json(
      { error: 'Failed to delete appointment' },
      { status: 500 }
    )
  }
}