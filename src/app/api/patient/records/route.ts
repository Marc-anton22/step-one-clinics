import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession, requireAuth } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const records = await prisma.medicalRecord.findMany({
      where: { patientId: session.id },
      include: {
        doctor: { select: { id: true, name: true } },
        appointment: { select: { id: true, preferredDate: true, preferredTime: true } },
        uploadedFiles: true,
      },
      orderBy: { createdAt: 'desc' }
    })

    const nutritionRecords = await prisma.nutritionRecord.findMany({
      where: { patientId: session.id },
      include: {
        appointment: { select: { id: true, preferredDate: true, preferredTime: true } },
      },
      orderBy: { createdAt: 'desc' }
    })

    const recoveryRecords = await prisma.recoveryRecord.findMany({
      where: { patientId: session.id },
      include: {
        appointment: { select: { id: true, preferredDate: true, preferredTime: true } },
      },
      orderBy: { createdAt: 'desc' }
    })

    // Combine all records
    const allRecords = [
      ...records.map(r => ({ ...r, recordType: 'medical', doctor: { name: r.doctor?.name } })),
      ...nutritionRecords.map(r => ({ ...r, recordType: 'nutrition' })),
      ...recoveryRecords.map(r => ({ ...r, recordType: 'recovery' })),
    ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    return NextResponse.json({ records: allRecords })
  } catch (error) {
    console.error('Get records error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch records' },
      { status: 500 }
    )
  }
}