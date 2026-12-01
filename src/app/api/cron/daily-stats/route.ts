import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    // Today's appointments
    const todayAppointments = await prisma.appointment.count({
      where: {
        preferredDate: { gte: today, lt: tomorrow },
      },
    })

    // Pending appointments
    const pendingAppointments = await prisma.appointment.count({
      where: { status: 'PENDING' },
    })

    // Completed today
    const completedToday = await prisma.appointment.count({
      where: {
        status: 'COMPLETED',
        updatedAt: { gte: today },
      },
    })

    // Total patients
    const totalPatients = await prisma.user.count({
      where: { role: 'PATIENT' },
    })

    // New patients this week
    const weekAgo = new Date()
    weekAgo.setDate(weekAgo.getDate() - 7)
    const newPatientsThisWeek = await prisma.user.count({
      where: {
        role: 'PATIENT',
        createdAt: { gte: weekAgo },
      },
    })

    // Revenue today (completed appointments)
    const completedAppointments = await prisma.appointment.findMany({
      where: {
        status: 'COMPLETED',
        updatedAt: { gte: today },
      },
      include: { service: { select: { price: true } } },
    })

    const revenueToday = completedAppointments.reduce(
      (sum, appt) => sum + appt.service.price,
      0
    )

    // Store stats
    await prisma.clinicSettings.upsert({
      where: { key: `daily_stats_${today.toISOString().split('T')[0]}` },
      update: {
        value: JSON.stringify({
          date: today.toISOString().split('T')[0],
          todayAppointments,
          pendingAppointments,
          completedToday,
          totalPatients,
          newPatientsThisWeek,
          revenueToday,
        }),
      },
      create: {
        key: `daily_stats_${today.toISOString().split('T')[0]}`,
        value: JSON.stringify({
          date: today.toISOString().split('T')[0],
          todayAppointments,
          pendingAppointments,
          completedToday,
          totalPatients,
          newPatientsThisWeek,
          revenueToday,
        }),
      },
    })

    return NextResponse.json({
      success: true,
      stats: {
        date: today.toISOString().split('T')[0],
        todayAppointments,
        pendingAppointments,
        completedToday,
        totalPatients,
        newPatientsThisWeek,
        revenueToday,
      },
    })
  } catch (error) {
    console.error('Daily stats cron error:', error)
    return NextResponse.json(
      { error: 'Cron job failed' },
      { status: 500 }
    )
  }
}