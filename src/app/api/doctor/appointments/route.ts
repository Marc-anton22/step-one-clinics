import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession, requireRole } from '@/lib/auth'

export async function GET() {
  try {
    const session = await requireRole(['DOCTOR', 'ADMIN'])

    const isAdmin = session.role === 'ADMIN'
    const where = isAdmin ? {} : { doctorId: session.id }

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
    console.error('Get doctor appointments error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch appointments' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await requireRole(['DOCTOR', 'ADMIN'])
    const body = await request.json()
    const { appointmentId, status } = body

    if (!appointmentId || !status) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const appointment = await prisma.appointment.update({
      where: { id: appointmentId },
      data: { status },
    })

    return NextResponse.json({ appointment })
  } catch (error) {
    console.error('Update appointment error:', error)
    return NextResponse.json(
      { error: 'Failed to update appointment' },
      { status: 500 }
    )
  }
}