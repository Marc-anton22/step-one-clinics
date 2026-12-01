import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { prisma } from './prisma'

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production-min-32-chars'
)

export interface UserPayload {
  id: string
  email: string
  name: string
  role: string
}

export async function createToken(payload: UserPayload): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_SECRET)
}

export async function verifyToken(token: string): Promise<UserPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET)
    return payload as unknown as UserPayload
  } catch {
    return null
  }
}

export async function getSession(): Promise<UserPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth-token')?.value
  if (!token) return null
  return verifyToken(token)
}

export async function requireAuth(): Promise<UserPayload> {
  const session = await getSession()
  if (!session) {
    throw new Error('Unauthorized')
  }
  return session
}

export async function requireRole(allowedRoles: string[]): Promise<UserPayload> {
  const session = await requireAuth()
  if (!allowedRoles.includes(session.role)) {
    throw new Error('Forbidden')
  }
  return session
}

export async function hashPassword(password: string): Promise<string> {
  const bcrypt = await import('bcryptjs')
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const bcrypt = await import('bcryptjs')
  return bcrypt.compare(password, hash)
}

// Check if patient has completed required consultation for a service
export async function canBookService(patientId: string, serviceType: string): Promise<{ allowed: boolean; reason?: string }> {
  const service = await prisma.service.findUnique({
    where: { type: serviceType }
  })

  if (!service) {
    return { allowed: false, reason: 'Service not found' }
  }

  if (!service.requiresConsultation || !service.consultationType) {
    return { allowed: true }
  }

  // Check if patient has completed the required consultation
  const completedConsultation = await prisma.medicalRecord.findFirst({
    where: {
      patientId,
      serviceType: service.consultationType,
      isConsultationCompleted: true,
    }
  })

  if (!completedConsultation) {
    const consultationService = await prisma.service.findUnique({
      where: { type: service.consultationType }
    })
    return {
      allowed: false,
      reason: `يجب حجز ${consultationService?.nameAr || 'الكشف المطلوب'} أولاً وإكماله قبل حجز هذه الخدمة`
    }
  }

  return { allowed: true }
}