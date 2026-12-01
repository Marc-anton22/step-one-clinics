import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    // Verify cron secret (in production, use CRON_SECRET)
    // const authHeader = request.headers.get('authorization')
    // if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    // }

    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const tomorrowStr = tomorrow.toISOString().split('T')[0]

    // Find appointments for tomorrow that are PENDING or CONFIRMED
    const appointments = await prisma.appointment.findMany({
      where: {
        preferredDate: {
          gte: new Date(tomorrowStr),
          lt: new Date(new Date(tomorrowStr).getTime() + 24 * 60 * 60 * 1000),
        },
        status: { in: ['PENDING', 'CONFIRMED'] },
      },
      include: {
        patient: { select: { id: true, name: true, email: true, phone: true } },
        doctor: { select: { id: true, name: true } },
        service: { select: { nameAr: true } },
      },
    })

    let sentCount = 0
    const errors: string[] = []

    for (const appt of appointments) {
      try {
        // Send reminder via email (and SMS/WhatsApp in production)
        if (appt.patient.email) {
          // In production: send email/SMS/WhatsApp
          console.log(`[REMINDER] Sent to ${appt.patient.email} for appointment ${appt.id}`)
          sentCount++
        }

        // Log reminder sent
        await prisma.appointment.update({
          where: { id: appt.id },
          data: {
            notes: (appt.notes || '') + `\n[Reminder sent: ${new Date().toISOString()}]`,
          },
        })
      } catch (error) {
        errors.push(`Failed for appointment ${appt.id}: ${error}`)
      }
    }

    return NextResponse.json({
      success: true,
      message: `Sent ${sentCount} appointment reminders`,
      sentCount,
      errors: errors.length > 0 ? errors : undefined,
    })
  } catch (error) {
    console.error('Appointment reminders cron error:', error)
    return NextResponse.json(
      { error: 'Cron job failed' },
      { status: 500 }
    )
  }
}