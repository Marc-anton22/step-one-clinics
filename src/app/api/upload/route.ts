import { NextRequest, NextResponse } from 'next/server'
import { uploadFile, validateFile } from '@/lib/storage'
import { getSession, requireRole } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    const folder = formData.get('folder') as 'medical-records' | 'avatars' | 'documents' || 'documents'

    if (!file) {
      return NextResponse.json({ error: 'لم يتم رفع أي ملف' }, { status: 400 })
    }

    // Validate file
    const validation = validateFile(file)
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 })
    }

    // Upload file
    const result = await uploadFile(file, folder)

    return NextResponse.json({
      success: true,
      file: result,
    })
  } catch (error) {
    console.error('File upload error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'فشل في رفع الملف' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await requireRole(['DOCTOR', 'ADMIN'])
    const { searchParams } = new URL(request.url)
    const url = searchParams.get('url')

    if (!url) {
      return NextResponse.json({ error: 'رابط الملف مطلوب' }, { status: 400 })
    }

    // Verify the file belongs to this doctor or admin can delete any
    // In production, add proper ownership verification

    const { del } = await import('@vercel/blob')
    await del(url)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('File delete error:', error)
    return NextResponse.json(
      { error: 'فشل في حذف الملف' },
      { status: 500 }
    )
  }
}