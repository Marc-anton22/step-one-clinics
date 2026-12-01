import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession, requireRole } from '@/lib/auth'
import { deleteFile } from '@/lib/storage'

export async function PATCH(request: NextRequest) {
  try {
    const session = await requireRole(['DOCTOR', 'ADMIN'])
    const body = await request.json()
    const { recordId, serviceType, diagnosis, treatmentPlan, notes, isConsultationCompleted } = body

    if (!recordId || !serviceType) {
      return NextResponse.json(
        { error: 'Record ID and service type are required' },
        { status: 400 }
      )
    }

    const isAdmin = session.role === 'ADMIN'
    let record: any

    // Find the record based on type
    if (serviceType === 'nutrition') {
      record = await prisma.nutritionRecord.findUnique({ where: { id: recordId } })
    } else if (serviceType === 'recovery') {
      record = await prisma.recoveryRecord.findUnique({ where: { id: recordId } })
    } else {
      record = await prisma.medicalRecord.findUnique({ where: { id: recordId } })
    }

    if (!record) {
      return NextResponse.json(
        { error: 'Record not found' },
        { status: 404 }
      )
    }

    if (!isAdmin && record.doctorId !== session.id) {
      return NextResponse.json(
        { error: 'Unauthorized to edit this record' },
        { status: 403 }
      )
    }

    // Build update data based on record type
    const updateData: any = {}

    if (serviceType === 'nutrition') {
      if (diagnosis !== undefined) updateData.dietPlan = diagnosis
      if (treatmentPlan !== undefined) updateData.notes = treatmentPlan
      if (notes !== undefined) updateData.notes = notes
      if (isConsultationCompleted !== undefined) updateData.isConsultationCompleted = isConsultationCompleted
    } else if (serviceType === 'recovery') {
      if (notes !== undefined) updateData.notes = notes
    } else {
      // medical
      if (diagnosis !== undefined) updateData.diagnosis = diagnosis
      if (treatmentPlan !== undefined) updateData.treatmentPlan = treatmentPlan
      if (notes !== undefined) updateData.notes = notes
      if (isConsultationCompleted !== undefined) updateData.isConsultationCompleted = isConsultationCompleted
    }

    const updatedRecord = await (serviceType === 'nutrition'
      ? prisma.nutritionRecord.update({ where: { id: recordId }, data: updateData })
      : serviceType === 'recovery'
        ? prisma.recoveryRecord.update({ where: { id: recordId }, data: updateData })
        : prisma.medicalRecord.update({ where: { id: recordId }, data: updateData }))

    return NextResponse.json({ record: updatedRecord })
  } catch (error) {
    console.error('Update record error:', error)
    return NextResponse.json(
      { error: 'Failed to update record' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await requireRole(['DOCTOR', 'ADMIN'])
    const { searchParams } = new URL(request.url)
    const recordId = searchParams.get('recordId')
    const serviceType = searchParams.get('serviceType')

    if (!recordId) {
      return NextResponse.json(
        { error: 'Record ID is required' },
        { status: 400 }
      )
    }

    const isAdmin = session.role === 'ADMIN'

    let record: any

    if (serviceType === 'nutrition') {
      record = await prisma.nutritionRecord.findUnique({ where: { id: recordId } })
    } else if (serviceType === 'recovery') {
      record = await prisma.recoveryRecord.findUnique({ where: { id: recordId } })
    } else {
      record = await prisma.medicalRecord.findUnique({ where: { id: recordId } })
    }

    if (!record) {
      return NextResponse.json({ error: 'Record not found' }, { status: 404 })
    }

    if (!isAdmin && record.doctorId !== session.id) {
      return NextResponse.json(
        { error: 'Unauthorized to delete this record' },
        { status: 403 }
      )
    }

    // Delete file from storage if exists
    if (record.pdfUrl) {
      try {
        await deleteFile(record.pdfUrl)
      } catch {
        // Ignore file deletion errors
      }
    }

    if (serviceType === 'nutrition') {
      await prisma.nutritionRecord.delete({ where: { id: recordId } })
    } else if (serviceType === 'recovery') {
      await prisma.recoveryRecord.delete({ where: { id: recordId } })
    } else {
      await prisma.medicalRecord.delete({ where: { id: recordId } })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete record error:', error)
    return NextResponse.json(
      { error: 'Failed to delete record' },
      { status: 500 }
    )
  }
}
