import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams

  const doctorId = searchParams.get('doctorId')
  const date = searchParams.get('date')
  const time = searchParams.get('time') || undefined

  if (!doctorId || !date) {
    return NextResponse.json(
      { error: 'Doctor ID and date are required' },
      { status: 400 }
    )
  }

  // Check for existing appointments
  const whereClause: any = {
    doctorId,
    preferredDate: new Date(date),
    status: { in: ['PENDING', 'CONFIRMED'] }
  }

  if (time) {
    whereClause.preferredTime = time
  }

  const existingAppointment = await prisma.appointment.findFirst({
    where: whereClause,
    select: {
      id: true,
      status: true,
      preferredTime: true,
    }
  })

  return NextResponse.json({
    available: !existingAppointment,
    conflictingAppointment: existingAppointment || null,
  })
}