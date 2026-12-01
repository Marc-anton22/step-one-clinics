import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    // Clean up old pending appointments (older than 7 days)
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const oldAppointments = await prisma.appointment.findMany({
      where: {
        status: 'PENDING',
        createdAt: { lt: sevenDaysAgo },
      },
      select: { id: true },
    })

    let deletedCount = 0
    for (const appt of oldAppointments) {
      await prisma.appointment.update({
        where: { id: appt.id },
        data: { status: 'CANCELLED' },
      })
      deletedCount++
    }

    // Clean up old cancelled appointments (older than 90 days)
    const ninetyDaysAgo = new Date()
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90)

    const oldCancelled = await prisma.appointment.deleteMany({
      where: {
        status: 'CANCELLED',
        updatedAt: { lt: ninetyDaysAgo },
      },
    })

    return NextResponse.json({
      success: true,
      message: `Cleaned up ${deletedCount} expired appointments, deleted ${oldCancelled.count} old cancelled appointments`,
      expiredCancelled: deletedCount,
      deletedOldCancelled: oldCancelled.count,
    })
  } catch (error) {
    console.error('Cleanup cron error:', error)
    return NextResponse.json(
      { error: 'Cron job failed' },
      { status: 500 }
    )
  }
}