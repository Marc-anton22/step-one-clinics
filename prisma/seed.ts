import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // ============================================
  // Create 3 Doctors with individual passwords
  // ============================================
  const doctors = [
    {
      email: 'dr.george@stepone.com',
      name: 'Dr. George Samir',
      phone: '+201299919376',
      role: 'ADMIN',
      specialization: 'Physiotherapy & Rehabilitation',
      licenseNumber: 'EGY-PT-001',
      bio: 'Specialist in musculoskeletal rehabilitation and sports injuries with 10+ years experience.',
      yearsExperience: 10,
      password: 'Dr. George Samir777#$$',
    },
    {
      email: 'dr.david@stepone.com',
      name: 'Dr. David Waleed',
      phone: '+201299919377',
      role: 'DOCTOR',
      specialization: 'Nutrition & Dietetics',
      licenseNumber: 'EGY-NUT-001',
      bio: 'Clinical nutritionist specializing in therapeutic diets and weight management.',
      yearsExperience: 8,
      password: 'Dr. David Waleed777#$$',
    },
    {
      email: 'dr.sarwat@stepone.com',
      name: 'Dr. David Sarwat',
      phone: '+201299919378',
      role: 'DOCTOR',
      specialization: 'Physical Therapy & Recovery',
      licenseNumber: 'EGY-PT-002',
      bio: 'Expert in post-surgical rehabilitation and recovery programs.',
      yearsExperience: 12,
      password: 'Dr. David Sarwat777#$$',
    },
  ]

  for (const doc of doctors) {
    const passwordHash = await bcrypt.hash(doc.password, 12)
    const user = await prisma.user.upsert({
      where: { email: doc.email },
      update: {
        passwordHash,
        name: doc.name,
        phone: doc.phone,
        role: doc.role as any,
      },
      create: {
        email: doc.email,
        passwordHash,
        name: doc.name,
        phone: doc.phone,
        role: doc.role as any,
      },
    })

    await prisma.doctorProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        specialization: doc.specialization,
        licenseNumber: doc.licenseNumber,
        bio: doc.bio,
        yearsExperience: doc.yearsExperience,
      },
    })
    console.log(`✅ Created doctor: ${doc.name}`)
  }

  // ============================================
  // Create 5 Services with prices
  // ============================================
  const services = [
    {
      name: 'Physical Therapy Consultation',
      nameAr: 'كشف العلاج الطبيعي',
      type: 'PT_CONSULTATION',
      category: 'PHYSIOTHERAPY',
      price: 400,
      duration: 30,
      description: 'Initial assessment and treatment plan for physical therapy',
      descriptionAr: 'تقييم أولي ووضع خطة علاجية للعلاج الطبيعي',
      requiresConsultation: false,
      consultationType: null,
    },
    {
      name: 'Physical Therapy Session',
      nameAr: 'جلسة العلاج الطبيعي',
      type: 'PT_SESSION',
      category: 'PHYSIOTHERAPY',
      price: 400,
      duration: 45,
      description: 'Follow-up physical therapy treatment session',
      descriptionAr: 'جلسة متابعة للعلاج الطبيعي',
      requiresConsultation: true,
      consultationType: 'PT_CONSULTATION',
    },
    {
      name: 'Nutrition Consultation',
      nameAr: 'كشف التغذية',
      type: 'NUTRITION_CONSULTATION',
      category: 'NUTRITION',
      price: 500,
      duration: 45,
      description: 'Initial nutrition assessment and diet plan',
      descriptionAr: 'تقييم تغذوي أولي ووضع خطة غذائية',
      requiresConsultation: false,
      consultationType: null,
    },
    {
      name: 'Nutrition Follow-up',
      nameAr: 'استشارة التغذية',
      type: 'NUTRITION_FOLLOWUP',
      category: 'NUTRITION',
      price: 250,
      duration: 30,
      description: 'Weekly nutrition follow-up consultation',
      descriptionAr: 'متابعة تغذوية أسبوعية',
      requiresConsultation: true,
      consultationType: 'NUTRITION_CONSULTATION',
    },
    {
      name: 'Recovery Session',
      nameAr: 'جلسة الاستشفاء',
      type: 'RECOVERY_SESSION',
      category: 'RECOVERY',
      price: 800,
      duration: 60,
      description: 'Advanced recovery and rehabilitation session',
      descriptionAr: 'جلسة استشفاء وتأهيل متقدمة',
      requiresConsultation: false,
      consultationType: null,
    },
  ]

  for (const svc of services) {
    await prisma.service.upsert({
      where: { type: svc.type },
      update: {},
      create: svc,
    })
    console.log(`✅ Created service: ${svc.nameAr} - ${svc.price} EGP`)
  }

  // ============================================
  // Create Clinic Settings
  // ============================================
  const settings = [
    { key: 'clinic_phone', value: '+201299919376', description: 'Main clinic phone number' },
    { key: 'clinic_email', value: 'steponeclinics@gmail.com', description: 'Clinic email' },
    { key: 'clinic_address', value: 'Al Azarita, Alexandria, Egypt', description: 'Clinic address' },
    { key: 'whatsapp_number', value: '201299919376', description: 'WhatsApp number for bookings' },
    { key: 'working_hours', value: 'Daily: 3:00 PM - 10:00 PM', description: 'Clinic working hours' },
    { key: 'payment_instructions', value: 'برجاء التواصل معنا علي رقم 01299919376 لدفع المبلغ لاتمام عمليه الحجز', description: 'Payment instructions for WhatsApp message' },
  ]

  for (const setting of settings) {
    await prisma.clinicSettings.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    })
  }
  console.log('✅ Created clinic settings')

  console.log('🎉 Database seed completed successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })