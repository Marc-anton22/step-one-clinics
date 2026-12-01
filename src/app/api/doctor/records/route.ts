import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession, requireRole } from '@/lib/auth'
import { uploadFile } from '@/lib/storage'

export async function GET() {
  try {
    const session = await requireRole(['DOCTOR', 'ADMIN'])

    const isAdmin = session.role === 'ADMIN'
    const doctorWhere = isAdmin ? {} : { doctorId: session.id }

    const records = await prisma.medicalRecord.findMany({
      where: doctorWhere,
      include: {
        patient: { select: { id: true, name: true } },
        appointment: { select: { id: true, preferredDate: true, preferredTime: true } },
        uploadedFiles: true,
      },
      orderBy: { createdAt: 'desc' }
    })

    const nutritionRecords = await prisma.nutritionRecord.findMany({
      where: doctorWhere,
      include: {
        patient: { select: { id: true, name: true } },
        appointment: { select: { id: true, preferredDate: true, preferredTime: true } },
      },
      orderBy: { createdAt: 'desc' }
    })

    const recoveryRecords = await prisma.recoveryRecord.findMany({
      where: doctorWhere,
      include: {
        patient: { select: { id: true, name: true } },
        appointment: { select: { id: true, preferredDate: true, preferredTime: true } },
      },
      orderBy: { createdAt: 'desc' }
    })

    const allRecords = [
      ...records.map(r => ({ ...r, recordType: 'medical', patient: { name: r.patient?.name } })),
      ...nutritionRecords.map(r => ({ ...r, recordType: 'nutrition', patient: { name: r.patient?.name } })),
      ...recoveryRecords.map(r => ({ ...r, recordType: 'recovery', patient: { name: r.patient?.name } })),
    ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    return NextResponse.json({ records: allRecords })
  } catch (error) {
    console.error('Get doctor records error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch records' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireRole(['DOCTOR', 'ADMIN'])
    const formData = await request.formData()

    const patientId = formData.get('patientId') as string
    const serviceType = formData.get('serviceType') as string
    const diagnosis = formData.get('diagnosis') as string
    const treatmentPlan = formData.get('treatmentPlan') as string
    const notes = formData.get('notes') as string
    const isConsultationCompleted = formData.get('isConsultationCompleted') === 'true'
    const pdfFile = formData.get('pdfFile') as File | null

    if (!patientId || !serviceType) {
      return NextResponse.json(
        { error: 'Patient ID and service type are required' },
        { status: 400 }
      )
    }

    let pdfUrl: string | undefined
    let pdfFileName: string | undefined

    // Upload file to Vercel Blob
    if (pdfFile && pdfFile.size > 0) {
      const result = await uploadFile(pdfFile, 'medical-records')
      pdfUrl = result.url
      pdfFileName = result.filename
    }

    // Create appropriate record based on service type
    if (serviceType === 'NUTRITION_CONSULTATION' || serviceType === 'NUTRITION_FOLLOWUP') {
      const record = await prisma.nutritionRecord.create({
        data: {
          patientId,
          doctorId: session.id,
          consultationType: serviceType,
          dietPlan: treatmentPlan || diagnosis || notes,
          notes: notes || diagnosis || treatmentPlan,
          pdfUrl,
          pdfFileName,
          isConsultationCompleted,
        }
      })
      return NextResponse.json({ record })
    }

    if (serviceType === 'RECOVERY_SESSION') {
      const record = await prisma.recoveryRecord.create({
        data: {
          patientId,
          doctorId: session.id,
          notes,
          pdfUrl,
          pdfFileName,
        }
      })
      return NextResponse.json({ record })
    }

    // Medical record for PT_CONSULTATION, PT_SESSION
    const record = await prisma.medicalRecord.create({
      data: {
        patientId,
        doctorId: session.id,
        serviceType,
        diagnosis,
        treatmentPlan,
        notes,
        pdfUrl,
        pdfFileName,
        isConsultationCompleted,
      }
    })

    return NextResponse.json({ record })
  } catch (error) {
    console.error('Create record error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create record' },
      { status: 500 }
    )
  }
}