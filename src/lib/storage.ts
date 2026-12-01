import { put, del, list } from '@vercel/blob'
import { v4 as uuidv4 } from 'uuid'

// File upload configuration
export const ALLOWED_FILE_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
export const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

export interface UploadResult {
  url: string
  filename: string
  size: number
  contentType: string
}

/**
 * Upload a file to Vercel Blob storage
 */
export async function uploadFile(
  file: File,
  folder: 'medical-records' | 'avatars' | 'documents' = 'documents'
): Promise<UploadResult> {
  // Validate file type
  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    throw new Error('نوع الملف غير مسموح. مسموح: PDF, JPEG, PNG, WebP')
  }

  // Validate file size
  if (file.size > MAX_FILE_SIZE) {
    throw new Error('حجم الملف كبير جداً. الحد الأقصى 10 ميجابايت')
  }

  // Generate unique filename
  const extension = file.name.split('.').pop()?.toLowerCase() || 'bin'
  const uniqueName = `${uuidv4()}.${extension}`
  const pathname = `${folder}/${uniqueName}`

  // Upload to Vercel Blob
  const blob = await put(pathname, file, {
    access: 'public',
    addRandomSuffix: false,
  })

  return {
    url: blob.url,
    filename: file.name,
    size: file.size,
    contentType: file.type,
  }
}

/**
 * Delete a file from Vercel Blob storage
 */
export async function deleteFile(url: string): Promise<void> {
  await del(url)
}

/**
 * List files in a folder
 */
export async function listFiles(folder: string): Promise<Array<{ url: string; pathname: string; size: number }>> {
  const { blobs } = await list({ prefix: folder })
  return blobs.map(blob => ({
    url: blob.url,
    pathname: blob.pathname,
    size: blob.size,
  }))
}

/**
 * Get file extension from MIME type
 */
export function getExtensionFromMimeType(mimeType: string): string {
  const extensions: Record<string, string> = {
    'application/pdf': 'pdf',
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  }
  return extensions[mimeType] || 'bin'
}

/**
 * Validate file on client side before upload
 */
export function validateFile(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    return { valid: false, error: 'نوع الملف غير مسموح. مسموح: PDF, JPEG, PNG, WebP' }
  }
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: 'حجم الملف كبير جداً. الحد الأقصى 10 ميجابايت' }
  }
  return { valid: true }
}