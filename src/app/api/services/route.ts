import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'

export async function GET() {
  try {
    const services = await prisma.service.findMany({
      where: { isActive: true },
      orderBy: { category: 'asc' }
    })

    return NextResponse.json({ services })
  } catch (error) {
    console.error('Get services error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch services' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session || !['DOCTOR', 'ADMIN'].includes(session.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, nameAr, type, category, price, duration, description, descriptionAr, requiresConsultation, consultationType } = body

    const service = await prisma.service.create({
      data: {
        name,
        nameAr,
        type,
        category,
        price,
        duration,
        description,
        descriptionAr,
        requiresConsultation: requiresConsultation || false,
        consultationType: consultationType || null,
      }
    })

    return NextResponse.json({ service })
  } catch (error) {
    console.error('Create service error:', error)
    return NextResponse.json(
      { error: 'Failed to create service' },
      { status: 500 }
    )
  }
}