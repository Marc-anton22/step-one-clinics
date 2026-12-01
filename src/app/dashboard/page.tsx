'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import Link from 'next/link'
import {
  Calendar, FileText, User, CreditCard, Settings, LogOut,
  Package, HeartPulse, Apple, Dumbbell, AlertCircle, CheckCircle,
  Clock, MapPin, Phone, Mail, ChevronRight,
  X, RotateCcw, Check, CheckCheck
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface Appointment {
  id: string
  service: {
    nameAr: string
    name: string
    price: number
    type: string
  }
  doctor: {
    name: string
  }
  preferredDate: string
  preferredTime: string
  status: string
  paymentStatus: boolean
  createdAt: string
}

interface MedicalRecord {
  id: string
  serviceType: string
  diagnosis?: string
  treatmentPlan?: string
  notes?: string
  pdfUrl?: string
  pdfFileName?: string
  isConsultationCompleted: boolean
  createdAt: string
}

interface PatientProfile {
  dateOfBirth?: string
  gender?: string
  address?: string
  emergencyContact?: string
  emergencyPhone?: string
  medicalHistory?: string
  avatar?: string
}

export default function PatientDashboard() {
  const { user, loading: authLoading, logout, refreshUser } = useAuth()
  const router = useRouter()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>([])
  const [profile, setProfile] = useState<PatientProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'appointments' | 'records' | 'profile'>('appointments')

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login')
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (user) {
      fetchData()
    }
  }, [user])

  const fetchData = async () => {
    try {
      const [appointmentsRes, recordsRes, profileRes] = await Promise.all([
        fetch('/api/appointments'),
        fetch('/api/patient/records'),
        fetch('/api/patient/profile'),
      ])

      if (appointmentsRes.ok) {
        const data = await appointmentsRes.json()
        setAppointments(data.appointments || [])
      }

      if (recordsRes.ok) {
        const data = await recordsRes.json()
        setMedicalRecords(data.records || [])
      }

      if (profileRes.ok) {
        const data = await profileRes.json()
        setProfile(data.profile)
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('ar-EG', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const formatTime = (timeStr: string) => {
    return timeStr
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      CONFIRMED: 'bg-green-100 text-green-800',
      CANCELLED: 'bg-red-100 text-red-800',
      COMPLETED: 'bg-blue-100 text-blue-800',
    }
    const labels: Record<string, string> = {
      PENDING: 'قيد الانتظار',
      CONFIRMED: 'مؤكد',
      CANCELLED: 'ملغي',
      COMPLETED: 'مكتمل',
    }
    return (
      <span className={cn('px-3 py-1 rounded-full text-xs font-medium', styles[status])}>
        {labels[status] || status}
      </span>
    )
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
      </div>
    )
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50 rtl">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className="text-xl font-heading font-bold text-primary">
                STEP ONE
              </Link>
              <nav className="hidden md:flex gap-6">
                <button
                  onClick={() => setActiveTab('appointments')}
                  className={cn('text-sm font-medium transition-colors', activeTab === 'appointments' ? 'text-primary' : 'text-gray-600 hover:text-primary')}
                >
                  مواعيدي
                </button>
                <button
                  onClick={() => setActiveTab('records')}
                  className={cn('text-sm font-medium transition-colors', activeTab === 'records' ? 'text-primary' : 'text-gray-600 hover:text-primary')}
                >
                  ملفي الطبي
                </button>
                <button
                  onClick={() => setActiveTab('profile')}
                  className={cn('text-sm font-medium transition-colors', activeTab === 'profile' ? 'text-primary' : 'text-gray-600 hover:text-primary')}
                >
                  ملفي الشخصي
                </button>
              </nav>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium text-gray-900">{user.name}</p>
                <p className="text-xs text-gray-500 capitalize">{user.role === 'PATIENT' ? 'مريض' : 'دكتور'}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                {profile?.avatar ? (
                  <img src={profile.avatar} alt={user.name} className="w-10 h-10 rounded-full" />
                ) : (
                  <span className="text-primary font-heading font-bold text-lg">
                    {user.name.charAt(0)}
                  </span>
                )}
              </div>
              <button
                onClick={logout}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                title="تسجيل الخروج"
              >
                <LogOut className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-primary via-secondary to-accent rounded-2xl p-6 md:p-8 text-white">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-heading font-bold mb-2">
                  أهلاً بك، {user.name.split(' ')[0]}! 👋
                </h1>
                <p className="text-white/90">
                  لوحة تحكمك الشخصية لمتابعة مواعيدك وملفك الطبي
                </p>
              </div>
              <Link
                href="/booking"
                className="mt-4 md:mt-0 px-6 py-3 bg-white/20 hover:bg-white/30 rounded-xl font-semibold text-white transition-colors backdrop-blur-sm border border-white/30 flex items-center gap-2"
              >
                <Calendar className="w-5 h-5" />
                حجز موعد جديد
              </Link>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard
            title="المواعيد القادمة"
            value={appointments.filter(a => a.status === 'PENDING' || a.status === 'CONFIRMED').length}
            icon={<Calendar className="w-6 h-6" />}
            color="bg-primary"
          />
          <StatCard
            title="المواعيد المكتملة"
            value={appointments.filter(a => a.status === 'COMPLETED').length}
            icon={<CheckCircle className="w-6 h-6" />}
            color="bg-green-500"
          />
          <StatCard
            title="السجلات الطبية"
            value={medicalRecords.length}
            icon={<FileText className="w-6 h-6" />}
            color="bg-accent"
          />
          <StatCard
            title="إجمالي المدفوع"
            value={`${appointments.filter(a => a.paymentStatus).reduce((sum, a) => sum + a.service.price, 0)} ج.م`}
            icon={<CreditCard className="w-6 h-6" />}
            color="bg-purple-500"
          />
        </div>

        {/* Tab Content */}
        {activeTab === 'appointments' && (
          <AppointmentsTab appointments={appointments} formatDate={formatDate} formatTime={formatTime} getStatusBadge={getStatusBadge} />
        )}

        {activeTab === 'records' && (
          <RecordsTab records={medicalRecords} />
        )}

        {activeTab === 'profile' && (
          <ProfileTab profile={profile} user={user} onUpdate={fetchData} />
        )}
      </main>
    </div>
  )
}

function StatCard({ title, value, icon, color }: { title: string; value: number | string; icon: React.ReactNode; color: string }) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`${color} p-3 rounded-xl`}>
          {icon}
        </div>
      </div>
    </div>
  )
}

function AppointmentsTab({
  appointments,
  formatDate,
  formatTime,
  getStatusBadge,
}: {
  appointments: Appointment[]
  formatDate: (date: string) => string
  formatTime: (time: string) => string
  getStatusBadge: (status: string) => React.ReactNode
}) {
  const upcomingAppointments = appointments.filter(a => a.status === 'PENDING' || a.status === 'CONFIRMED')
  const pastAppointments = appointments.filter(a => a.status === 'COMPLETED' || a.status === 'CANCELLED')

  if (appointments.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-12 text-center">
        <Calendar className="w-16 h-16 mx-auto text-gray-300 mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">لا توجد مواعيد محجوزة</h3>
        <p className="text-gray-500 mb-6">ابدأ رحلتك نحو التعافي بحجز موعدك الأول</p>
        <Link
          href="/booking"
          className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition-colors"
        >
          <Calendar className="w-5 h-5" />
          احجز موعداً الآن
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {upcomingAppointments.length > 0 && (
        <section>
          <h2 className="text-xl font-heading font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            المواعيد القادمة ({upcomingAppointments.length})
          </h2>
          <div className="space-y-3">
            {upcomingAppointments.map((apt) => (
              <AppointmentCard
                key={apt.id}
                appointment={apt}
                formatDate={formatDate}
                formatTime={formatTime}
                getStatusBadge={getStatusBadge}
                showPayment={!apt.paymentStatus}
              />
            ))}
          </div>
        </section>
      )}

      {pastAppointments.length > 0 && (
        <section>
          <h2 className="text-xl font-heading font-bold text-gray-900 mb-4 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            المواعيد السابقة ({pastAppointments.length})
          </h2>
          <div className="space-y-3">
            {pastAppointments.map((apt) => (
              <AppointmentCard
                key={apt.id}
                appointment={apt}
                formatDate={formatDate}
                formatTime={formatTime}
                getStatusBadge={getStatusBadge}
                showPayment={false}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function AppointmentCard({
  appointment,
  formatDate,
  formatTime,
  getStatusBadge,
  showPayment,
  isDoctor = false,
  onCancel,
  onReschedule,
  onConfirm,
  onComplete,
}: {
  appointment: Appointment
  formatDate: (date: string) => string
  formatTime: (time: string) => string
  getStatusBadge: (status: string) => React.ReactNode
  showPayment: boolean
  isDoctor?: boolean
  onCancel?: (id: string) => void
  onReschedule?: (id: string) => void
  onConfirm?: (id: string) => void
  onComplete?: (id: string) => void
}) {
  const serviceIcons: Record<string, React.ReactNode> = {
    PT_CONSULTATION: <HeartPulse className="w-5 h-5" />,
    PT_SESSION: <Dumbbell className="w-5 h-5" />,
    NUTRITION_CONSULTATION: <Apple className="w-5 h-5" />,
    NUTRITION_FOLLOWUP: <Apple className="w-5 h-5" />,
    RECOVERY_SESSION: <Package className="w-5 h-5" />,
  }

  const canCancel = ['PENDING', 'CONFIRMED'].includes(appointment.status)
  const canReschedule = ['PENDING', 'CONFIRMED'].includes(appointment.status)
  const isOwner = !isDoctor

  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
            {serviceIcons[appointment.service.type] || <HeartPulse className="w-6 h-6" />}
          </div>
          <div>
            <h3 className="font-heading font-semibold text-gray-900">{appointment.service.nameAr}</h3>
            <p className="text-sm text-gray-500">مع {appointment.doctor.name}</p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center gap-4 w-full md:w-auto">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="w-4 h-4" />
            <span>{formatDate(appointment.preferredDate)}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Clock className="w-4 h-4" />
            <span>{formatTime(appointment.preferredTime)}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <CreditCard className="w-4 h-4" />
            <span>{appointment.service.price} ج.م</span>
          </div>
          {getStatusBadge(appointment.status)}
        </div>
      </div>

      {/* Action Buttons */}
      {(isOwner || isDoctor) && (canCancel || canReschedule) && (
        <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-2">
          {canCancel && (
            <button
              onClick={() => onCancel?.(appointment.id)}
              className="px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1"
            >
              <X className="w-4 h-4" />
              {isDoctor ? 'إلغاء' : 'إلغاء الموعد'}
            </button>
          )}
          {canReschedule && (
            <button
              onClick={() => onReschedule?.(appointment.id)}
              className="px-4 py-2 text-sm font-medium text-primary hover:text-primary/80 hover:bg-primary/5 rounded-lg transition-colors flex items-center gap-1"
            >
              <RotateCcw className="w-4 h-4" />
              {isDoctor ? 'إعادة جدولة' : 'تغيير الموعد'}
            </button>
          )}
          {isDoctor && appointment.status === 'PENDING' && (
            <button
              onClick={() => onConfirm?.(appointment.id)}
              className="px-4 py-2 text-sm font-medium text-green-600 hover:text-green-700 hover:bg-green-50 rounded-lg transition-colors flex items-center gap-1"
            >
              <Check className="w-4 h-4" />
              تأكيد
            </button>
          )}
          {isDoctor && appointment.status === 'CONFIRMED' && (
            <button
              onClick={() => onComplete?.(appointment.id)}
              className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-1"
            >
              <CheckCheck className="w-4 h-4" />
              إكمال
            </button>
          )}
        </div>
      )}

      {showPayment && !appointment.paymentStatus && (
        <div className="mt-4 pt-4 border-t border-gray-100 bg-amber-50 rounded-lg p-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2 text-amber-800">
              <AlertCircle className="w-5 h-5" />
              <span className="font-medium">الموعد في انتظار تأكيد الدفع</span>
            </div>
            <p className="text-sm text-amber-700">
              برجاء التواصل معنا على رقم 01299919376 لدفع المبلغ لإتمام عملية الحجز
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

function RecordsTab({ records }: { records: MedicalRecord[] }) {
  if (records.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-12 text-center">
        <FileText className="w-16 h-16 mx-auto text-gray-300 mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">لا توجد سجلات طبية بعد</h3>
        <p className="text-gray-500">ستظهر سجلاتك الطبية هنا بعد زيارتك للعيادة</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {records.map((record) => (
        <div key={record.id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-heading font-semibold text-gray-900">
                  {record.serviceType === 'PT_CONSULTATION' && 'كشف علاج طبيعي'}
                  {record.serviceType === 'PT_SESSION' && 'جلسة علاج طبيعي'}
                  {record.serviceType === 'NUTRITION_CONSULTATION' && 'كشف تغذية'}
                  {record.serviceType === 'NUTRITION_FOLLOWUP' && 'استشارة تغذية'}
                  {record.serviceType === 'RECOVERY_SESSION' && 'جلسة استشفاء'}
                </h3>
                <p className="text-sm text-gray-500">
                  {new Date(record.createdAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {record.isConsultationCompleted && (
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  مكتمل
                </span>
              )}
              {record.pdfUrl && (
                <a
                  href={record.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors flex items-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  عرض التقرير
                </a>
              )}
            </div>
          </div>

          {(record.diagnosis || record.treatmentPlan || record.notes) && (
            <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
              {record.diagnosis && (
                <div className="text-sm">
                  <span className="font-medium text-gray-700">التشخيص: </span>
                  <span className="text-gray-600">{record.diagnosis}</span>
                </div>
              )}
              {record.treatmentPlan && (
                <div className="text-sm">
                  <span className="font-medium text-gray-700">خطة العلاج: </span>
                  <span className="text-gray-600">{record.treatmentPlan}</span>
                </div>
              )}
              {record.notes && (
                <div className="text-sm">
                  <span className="font-medium text-gray-700">ملاحظات: </span>
                  <span className="text-gray-600">{record.notes}</span>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

function ProfileTab({ profile, user, onUpdate }: { profile: PatientProfile | null; user: any; onUpdate: () => void }) {
  const [editMode, setEditMode] = useState(false)
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    dateOfBirth: profile?.dateOfBirth ? new Date(profile.dateOfBirth).toISOString().split('T')[0] : '',
    gender: profile?.gender || '',
    address: profile?.address || '',
    emergencyContact: profile?.emergencyContact || '',
    emergencyPhone: profile?.emergencyPhone || '',
    medicalHistory: profile?.medicalHistory || '',
  })
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleSave = async () => {
    setSaving(true)
    setMessage(null)
    try {
      const res = await fetch('/api/patient/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      if (res.ok) {
        setMessage({ type: 'success', text: 'تم حفظ التغييرات بنجاح' })
        setEditMode(false)
        onUpdate()
      } else {
        setMessage({ type: 'error', text: 'فشل في حفظ التغييرات' })
      }
    } catch {
      setMessage({ type: 'error', text: 'حدث خطأ، يرجى المحاولة مرة أخرى' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Profile Header */}
        <div className="bg-gradient-to-r from-primary via-secondary to-accent p-6 md:p-8 text-white">
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <div className="relative">
              {profile?.avatar ? (
                <img src={profile.avatar} alt={user.name} className="w-24 h-24 rounded-full border-4 border-white/30" />
              ) : (
                <div className="w-24 h-24 rounded-full border-4 border-white/30 bg-white/20 flex items-center justify-center">
                  <span className="text-3xl font-heading font-bold">{user.name.charAt(0)}</span>
                </div>
              )}
              {editMode && (
                <label className="absolute bottom-0 right-0 w-8 h-8 bg-white rounded-full flex items-center justify-center cursor-pointer shadow-lg hover:bg-gray-100">
                  <input type="file" accept="image/*" className="sr-only" onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      const reader = new FileReader()
                      reader.onload = () => setFormData(prev => ({ ...prev, avatar: reader.result as string }))
                      reader.readAsDataURL(file)
                    }
                  }} />
                </label>
              )}
            </div>
            <div className="text-center md:text-left">
              <h2 className="text-2xl font-heading font-bold">{formData.name}</h2>
              <p className="text-white/80">{user.email}</p>
              <p className="text-white/70 text-sm mt-1">{formData.phone}</p>
              <span className="inline-block mt-2 px-3 py-1 bg-white/20 rounded-full text-xs font-medium">
                مريض
              </span>
            </div>
          </div>
        </div>

        {/* Profile Form */}
        <div className="p-6 space-y-6">
          {message && (
            <div className={cn('p-4 rounded-lg', message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800')}>
              {message.text}
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            <InputField label="الاسم الكامل" name="name" value={formData.name} onChange={setFormData} disabled={!editMode} required />
            <InputField label="البريد الإلكتروني" name="email" type="email" value={formData.email} onChange={setFormData} disabled={true} />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <InputField label="رقم الهاتف" name="phone" type="tel" value={formData.phone} onChange={setFormData} disabled={!editMode} />
            <InputField label="تاريخ الميلاد" name="dateOfBirth" type="date" value={formData.dateOfBirth} onChange={setFormData} disabled={!editMode} />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <SelectField
              label="النوع"
              name="gender"
              value={formData.gender}
              onChange={setFormData}
              disabled={!editMode}
              options={[
                { value: 'male', label: 'ذكر' },
                { value: 'female', label: 'أنثى' },
              ]}
            />
            <InputField label="جهة اتصال طارئة" name="emergencyContact" value={formData.emergencyContact} onChange={setFormData} disabled={!editMode} />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <InputField label="هاتف الطوارئ" name="emergencyPhone" type="tel" value={formData.emergencyPhone} onChange={setFormData} disabled={!editMode} />
          </div>

          <InputField
            label="العنوان"
            name="address"
            value={formData.address}
            onChange={setFormData}
            disabled={!editMode}
            fullWidth
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">السجل المرضي</label>
            <textarea
              value={formData.medicalHistory}
              onChange={(e) => setFormData(prev => ({ ...prev, medicalHistory: e.target.value }))}
              disabled={!editMode}
              rows={4}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary disabled:bg-gray-50 disabled:cursor-not-allowed transition-all"
              placeholder="أي حساسيات، أمراض مزمنة، عمليات سابقة، أدوية حالية..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            {editMode ? (
              <>
                <button
                  onClick={() => { setEditMode(false); setFormData({ ...formData }) }}
                  className="px-6 py-2 text-gray-600 hover:text-gray-800 font-medium"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="px-6 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  {saving ? 'جاري الحفظ...' : 'حفظ التغييرات'}
                </button>
              </>
            ) : (
              <button
                onClick={() => setEditMode(true)}
                className="px-6 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors"
              >
                تعديل البيانات
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function InputField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  disabled,
  required,
  fullWidth,
}: {
  label: string
  name: string
  type?: string
  value: string
  onChange: (data: any) => void
  disabled?: boolean
  required?: boolean
  fullWidth?: boolean
}) {
  return (
    <div className={cn(fullWidth && 'md:col-span-2')}>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange((prev: any) => ({ ...prev, [name]: e.target.value }))}
        disabled={disabled}
        required={required}
        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary disabled:bg-gray-50 disabled:cursor-not-allowed transition-all"
      />
    </div>
  )
}

function SelectField({
  label,
  name,
  value,
  onChange,
  disabled,
  options,
}: {
  label: string
  name: string
  value: string
  onChange: (data: any) => void
  disabled?: boolean
  options: { value: string; label: string }[]
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange((prev: any) => ({ ...prev, [name]: e.target.value }))}
        disabled={disabled}
        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary disabled:bg-gray-50 disabled:cursor-not-allowed transition-all appearance-none bg-no-repeat bg-right pr-10"
        style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 fill=%22none%22 viewBox=%220 0 24 24%22 stroke=%22%236b7280%22%3E%3Cpath stroke-linecap=%22round%22 stroke-linejoin=%22round%22 stroke-width=%222%22 d=%22M19 9l-7 7-7-7%22/%3E%3C/svg%3E")', backgroundSize: '1.5rem' }}
      >
        <option value="">اختر...</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  )
}