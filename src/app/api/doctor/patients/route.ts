import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession, requireRole } from '@/lib/auth'

export async function GET() {
  try {
    const session = await requireRole(['DOCTOR', 'ADMIN'])

    // If ADMIN, get all patients with patient profile
    // If DOCTOR, get only patients who have appointments with this doctor
    let patientIds: string[]

    if (session.role === 'ADMIN') {
      const allPatients = await prisma.user.findMany({
        where: { role: 'PATIENT' },
        select: { id: true }
      })
      patientIds = allPatients.map(p => p.id)
    } else {
      const appointments = await prisma.appointment.findMany({
        where: { doctorId: session.id },
        select: { patientId: true },
        distinct: ['patientId'],
      })
      patientIds = appointments.map(a => a.patientId)
    }

    const patients = await prisma.user.findMany({
      where: { id: { in: patientIds } },
      include: {
        patientProfile: true,
      },
      orderBy: { name: 'asc' }
    })

    return NextResponse.json({ patients })
  } catch (error) {
    console.error('Get doctor patients error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch patients' },
      { status: 500 }
    )
  }
}