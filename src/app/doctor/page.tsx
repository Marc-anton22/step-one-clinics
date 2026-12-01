'use client'

export const dynamic = 'force-dynamic'

import React, { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import Link from 'next/link'
import {
  Calendar, FileText, User, CreditCard, Settings, LogOut,
  Package, HeartPulse, Apple, Dumbbell, AlertCircle, CheckCircle,
  Clock, MapPin, Phone, Mail, ChevronRight, Plus, Trash2, Edit3,
  Search, Filter, Download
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
  patient: {
    id: string
    name: string
    email: string
    phone: string
  }
  doctor: {
    id: string
    name: string
  }
  preferredDate: string
  preferredTime: string
  status: string
  paymentStatus: boolean
  createdAt: string
}

interface Patient {
  id: string
  name: string
  email: string
  phone: string
  patientProfile?: {
    dateOfBirth?: string | null
    gender?: string | null
    address?: string | null
    emergencyContact?: string | null
    emergencyPhone?: string | null
  } | null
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
  patient?: {
    id: string
    name: string
  }
  doctor?: {
    id: string
    name: string
  }
  recordType?: string
}

function DoctorDashboardContent() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'appointments' | 'patients' | 'records'>('appointments')
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null)
  const [showAddRecord, setShowAddRecord] = useState(false)
  const [recordForm, setRecordForm] = useState({
    patientId: '',
    serviceType: 'PT_CONSULTATION',
    diagnosis: '',
    treatmentPlan: '',
    notes: '',
    pdfFile: null as File | null,
  })

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
    }
    fetchData()
  }, [user, router])

  const fetchData = async () => {
    try {
      const [appsRes, patientsRes] = await Promise.all([
        fetch('/api/doctor/appointments'),
        fetch('/api/doctor/patients'),
      ])

      if (appsRes.ok) {
        const data = await appsRes.json()
        setAppointments(data.appointments || [])
      }

      if (patientsRes.ok) {
        const data = await patientsRes.json()
        setPatients(data.patients || [])
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchRecords = async (patientId?: string) => {
    try {
      const url = patientId ? `/api/doctor/records?patientId=${patientId}` : '/api/doctor/records'
      const res = await fetch(url)
      if (res.ok) {
        const data = await res.json()
        setMedicalRecords(data.records || [])
      }
    } catch (error) {
      console.error('Failed to fetch records:', error)
    }
  }

  useEffect(() => {
    if (activeTab === 'records') {
      fetchRecords(selectedPatientId || undefined)
    }
  }, [activeTab, selectedPatientId])

  // Auto-select patient from URL query param
  useEffect(() => {
    const patientIdFromUrl = searchParams.get('patientId')
    if (patientIdFromUrl) {
      setSelectedPatientId(patientIdFromUrl)
      setActiveTab('patients')
    }
  }, [searchParams])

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

  const handleLogout = async () => {
    await logout()
    router.push('/')
  }

  const handleAddRecord = async (e: React.FormEvent) => {
    e.preventDefault()
    const formData = new FormData()
    formData.append('patientId', recordForm.patientId)
    formData.append('serviceType', recordForm.serviceType)
    formData.append('diagnosis', recordForm.diagnosis)
    formData.append('treatmentPlan', recordForm.treatmentPlan)
    formData.append('notes', recordForm.notes)
    if (recordForm.pdfFile) {
      formData.append('pdfFile', recordForm.pdfFile)
    }

    try {
      const res = await fetch('/api/doctor/records', {
        method: 'POST',
        body: formData,
      })
      if (res.ok) {
        setShowAddRecord(false)
        setRecordForm({ patientId: '', serviceType: 'PT_CONSULTATION', diagnosis: '', treatmentPlan: '', notes: '', pdfFile: null })
        fetchData()
      } else {
        const err = await res.json()
        alert(err.error || 'فشل إضافة السجل الطبي')
      }
    } catch {
      alert('حدث خطأ، يرجى المحاولة مرة أخرى')
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setRecordForm(prev => ({ ...prev, pdfFile: e.target.files![0] }))
    }
  }

  const handleDeleteRecord = async (recordId: string, serviceType: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا السجل الطبي؟')) return
    try {
      const res = await fetch(`/api/doctor/records/[id]?recordId=${recordId}&serviceType=${serviceType}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        fetchData()
        fetchRecords(selectedPatientId || undefined)
      } else {
        alert('فشل حذف السجل الطبي')
      }
    } catch {
      alert('حدث خطأ، يرجى المحاولة مرة أخرى')
    }
  }

  const handleEditRecord = async (e: React.FormEvent, record: MedicalRecord) => {
    e.preventDefault()
    const formData = new FormData()
    formData.append('recordId', record.id)
    formData.append('serviceType', record.serviceType)
    formData.append('diagnosis', record.diagnosis || '')
    formData.append('treatmentPlan', record.treatmentPlan || '')
    formData.append('notes', record.notes || '')
    formData.append('isConsultationCompleted', record.isConsultationCompleted.toString())

    try {
      const res = await fetch('/api/doctor/records/[id]', {
        method: 'PATCH',
        body: formData,
      })
      if (res.ok) {
        fetchRecords(selectedPatientId || undefined)
      } else {
        const err = await res.json()
        alert(err.error || 'فشل تعديل السجل الطبي')
      }
    } catch {
      alert('حدث خطأ، يرجى المحاولة مرة أخرى')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
      </div>
    )
  }

  if (!user) return null

  const isAdmin = user.role === 'ADMIN'

  return (
    <div className="min-h-screen bg-gray-50 rtl">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link href="/doctor" className="text-xl font-heading font-bold text-primary">
                STEP ONE
              </Link>
              <nav className="hidden md:flex gap-6">
                <button
                  onClick={() => setActiveTab('appointments')}
                  className={cn('text-sm font-medium transition-colors', activeTab === 'appointments' ? 'text-primary' : 'text-gray-600 hover:text-primary')}
                >
                  المواعيد
                </button>
                <button
                  onClick={() => setActiveTab('patients')}
                  className={cn('text-sm font-medium transition-colors', activeTab === 'patients' ? 'text-primary' : 'text-gray-600 hover:text-primary')}
                >
                  {isAdmin ? 'جميع المرضى' : 'مرضاي'}
                </button>
                <button
                  onClick={() => setActiveTab('records')}
                  className={cn('text-sm font-medium transition-colors', activeTab === 'records' ? 'text-primary' : 'text-gray-600 hover:text-primary')}
                >
                  السجلات الطبية
                </button>
              </nav>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium text-gray-900">{user.name}</p>
                <p className="text-xs text-gray-500 capitalize">{isAdmin ? 'مدير النظام' : 'دكتور'}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="text-primary font-heading font-bold text-lg">
                  {user.name.charAt(0)}
                </span>
              </div>
              <button
                onClick={handleLogout}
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
                  أهلاً دكتور {user.name.split(' ')[0]}! 👋
                </h1>
                <p className="text-white/90">
                  لوحة تحكمك لإدارة المرضى والمواعيد والسجلات الطبية
                </p>
              </div>
              <button
                onClick={() => setShowAddRecord(true)}
                className="px-6 py-3 bg-white text-primary rounded-xl font-semibold hover:bg-gray-100 transition-colors flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                إضافة سجل طبي جديد
              </button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">المواعيد القادمة</p>
                <p className="text-2xl font-bold text-gray-900">
                  {appointments.filter(a => a.status === 'PENDING' || a.status === 'CONFIRMED').length}
                </p>
              </div>
              <div className="bg-primary p-3 rounded-xl">
                <Calendar className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">{isAdmin ? 'إجمالي المرضى' : 'مرضاي'}</p>
                <p className="text-2xl font-bold text-gray-900">{patients.length}</p>
              </div>
              <div className="bg-secondary p-3 rounded-xl">
                <User className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">السجلات الطبية</p>
                <p className="text-2xl font-bold text-gray-900">{appointments.filter(a => a.status === 'COMPLETED').length}</p>
              </div>
              <div className="bg-accent p-3 rounded-xl">
                <FileText className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">المكتمل</p>
                <p className="text-2xl font-bold text-gray-900">
                  {appointments.filter(a => a.paymentStatus).length}
                </p>
              </div>
              <div className="bg-purple-500 p-3 rounded-xl">
                <CreditCard className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'appointments' && (
          <AppointmentsTab appointments={appointments} formatDate={formatDate} formatTime={formatTime} getStatusBadge={getStatusBadge} />
        )}

        {activeTab === 'patients' && (
          <PatientsTab patients={patients} onSelectPatient={setSelectedPatientId} medicalRecords={medicalRecords} onEditRecord={handleEditRecord} onDeleteRecord={handleDeleteRecord} />
        )}

        {activeTab === 'records' && (
          <RecordsTab records={medicalRecords} selectedPatientId={selectedPatientId} onEditRecord={handleEditRecord} onDeleteRecord={handleDeleteRecord} />
        )}

        {/* Add Record Modal */}
        {showAddRecord && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-6 md:p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <h2 className="text-xl font-heading font-bold text-gray-900 mb-6">
                إضافة سجل طبي جديد
              </h2>
              <form onSubmit={handleAddRecord} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    المريض *
                  </label>
                  <select
                    value={recordForm.patientId}
                    onChange={e => setRecordForm(prev => ({ ...prev, patientId: e.target.value }))}
                    className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                    required
                  >
                    <option value="">اختر مريضاً</option>
                    {patients.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    نوع الخدمة *
                  </label>
                  <select
                    value={recordForm.serviceType}
                    onChange={e => setRecordForm(prev => ({ ...prev, serviceType: e.target.value }))}
                    className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                    required
                  >
                    <option value="PT_CONSULTATION">كشف علاج طبيعي</option>
                    <option value="PT_SESSION">جلسة علاج طبيعي</option>
                    <option value="NUTRITION_CONSULTATION">كشف تغذية</option>
                    <option value="NUTRITION_FOLLOWUP">استشارة تغذية</option>
                    <option value="RECOVERY_SESSION">جلسة استشفاء</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    التشخيص
                  </label>
                  <textarea
                    value={recordForm.diagnosis}
                    onChange={e => setRecordForm(prev => ({ ...prev, diagnosis: e.target.value }))}
                    rows={3}
                    className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                    placeholder="أدخل التشخيص..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    خطة العلاج
                  </label>
                  <textarea
                    value={recordForm.treatmentPlan}
                    onChange={e => setRecordForm(prev => ({ ...prev, treatmentPlan: e.target.value }))}
                    rows={3}
                    className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                    placeholder="أدخل خطة العلاج..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ملاحظات إضافية
                  </label>
                  <textarea
                    value={recordForm.notes}
                    onChange={e => setRecordForm(prev => ({ ...prev, notes: e.target.value }))}
                    rows={3}
                    className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                    placeholder="أدخل ملاحظات إضافية..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    رفع ملف (PDF / صورة)
                  </label>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    onChange={handleFileChange}
                    className="w-full px-4 py-3 border border-dashed rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 py-3 px-6 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition-colors"
                  >
                    حفظ السجل
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddRecord(false)}
                    className="flex-1 py-3 px-6 border border-gray-300 rounded-xl text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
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
              <div key={apt.id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                      <HeartPulse className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-heading font-semibold text-gray-900">{apt.service.nameAr}</h3>
                      <p className="text-sm text-gray-500">مريض: {apt.patient.name}</p>
                    </div>
                  </div>
                  <div className="flex flex-col md:flex-row md:items-center gap-4 w-full md:w-auto">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span>{formatDate(apt.preferredDate)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Clock className="w-4 h-4" />
                      <span>{formatTime(apt.preferredTime)}</span>
                    </div>
                    {getStatusBadge(apt.status)}
                  </div>
                </div>
              </div>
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
              <div key={apt.id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-heading font-semibold text-gray-900">{apt.service.nameAr}</h3>
                      <p className="text-sm text-gray-500">مريض: {apt.patient.name}</p>
                    </div>
                  </div>
                  <div className="flex flex-col md:flex-row md:items-center gap-4 w-full md:w-auto">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span>{formatDate(apt.preferredDate)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Clock className="w-4 h-4" />
                      <span>{formatTime(apt.preferredTime)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CreditCard className="w-4 h-4" />
                      <span>{apt.service.price} ج.م</span>
                    </div>
                    {getStatusBadge(apt.status)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function PatientsTab({
  patients,
  onSelectPatient,
  medicalRecords,
  onEditRecord,
  onDeleteRecord,
}: {
  patients: Patient[]
  onSelectPatient: (id: string | null) => void
  medicalRecords: MedicalRecord[]
  onEditRecord: (e: React.FormEvent, record: MedicalRecord) => Promise<void>
  onDeleteRecord: (recordId: string, serviceType: string) => Promise<void>
}) {
  const [viewingPatientId, setViewingPatientId] = useState<string | null>(null)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-heading font-bold text-gray-900">
          Liste patients ({patients.length})
        </h2>
      </div>

      {patients.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center">
          <User className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">لا توجد مرضى</h3>
          <p className="text-gray-500">سيظهر المرضى هنا بعد حجز أول موعد لهم</p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-3 text-sm font-medium text-gray-600">الاسم</th>
                  <th className="px-6 py-3 text-sm font-medium text-gray-600">الإيميل</th>
                  <th className="px-6 py-3 text-sm font-medium text-gray-600">الهاتف</th>
                  <th className="px-6 py-3 text-sm font-medium text-gray-600">النوع</th>
                  <th className="px-6 py-3 text-sm font-medium text-gray-600">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {patients.map((patient) => (
                  <tr key={patient.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                          {patient.name.charAt(0)}
                        </div>
                        <span className="font-medium text-gray-900">{patient.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{patient.email}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{patient.phone}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className="px-2 py-1 rounded bg-primary/10 text-primary text-xs font-medium">مريض</span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <button
                        onClick={() => {
                          setViewingPatientId(patient.id)
                          onSelectPatient(patient.id)
                        }}
                        className="text-primary hover:text-primary/80 font-medium"
                      >
                        عرض السجلات <ChevronRight className="w-4 h-4 ml-1" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {viewingPatientId && (
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-heading font-bold text-gray-900">
                  سجلات المريض: {patients.find(p => p.id === viewingPatientId)?.name}
                </h3>
                <button
                  onClick={() => {
                    setViewingPatientId(null)
                    onSelectPatient(null)
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <RecordsTab records={medicalRecords.filter(r => r.patient?.id === viewingPatientId)} selectedPatientId={viewingPatientId} onEditRecord={onEditRecord} onDeleteRecord={onDeleteRecord} />
            </div>
          )}
        </>
      )}
    </div>
  )
}

function RecordsTab({ records, selectedPatientId, onEditRecord, onDeleteRecord }: { records: MedicalRecord[]; selectedPatientId?: string | null; onEditRecord: (e: React.FormEvent, record: MedicalRecord) => Promise<void>; onDeleteRecord: (recordId: string, serviceType: string) => Promise<void> }) {
  const [editingRecord, setEditingRecord] = useState<MedicalRecord | null>(null)

  const getRecordTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      PT_CONSULTATION: 'كشف علاج طبيعي',
      PT_SESSION: 'جلسة علاج طبيعي',
      NUTRITION_CONSULTATION: 'كشف تغذية',
      NUTRITION_FOLLOWUP: 'استشارة تغذية',
      RECOVERY_SESSION: 'جلسة استشفاء',
    }
    return labels[type] || type
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('ar-EG', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-heading font-bold text-gray-900">
          السجلات الطبية ({records.length})
        </h2>
        {selectedPatientId && (
          <span className="text-sm text-gray-500">
            مريض محدد - عرض سجلاته فقط
          </span>
        )}
      </div>

      {records.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center">
          <FileText className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">لا توجد سجلات طبية بعد</h3>
          <p className="text-gray-500">أضف سجلاً طبياً جديداً من خلال الزرار في الأعلى</p>
        </div>
      ) : (
        <div className="space-y-4">
          {records.map((record) => (
            <div key={record.id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              {editingRecord?.id === record.id ? (
                <form onSubmit={(e) => onEditRecord(e, record)} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      نوع الخدمة *
                    </label>
                    <select
                      value={record.serviceType}
                      onChange={(e) => setEditingRecord(prev => prev ? { ...prev, serviceType: e.target.value } : null)}
                      className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                      required
                    >
                      <option value="PT_CONSULTATION">كشف علاج طبيعي</option>
                      <option value="PT_SESSION">جلسة علاج طبيعي</option>
                      <option value="NUTRITION_CONSULTATION">كشف تغذية</option>
                      <option value="NUTRITION_FOLLOWUP">استشارة تغذية</option>
                      <option value="RECOVERY_SESSION">جلسة استشفاء</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      التشخيص
                    </label>
                    <textarea
                      value={record.diagnosis || ''}
                      onChange={(e) => setEditingRecord(prev => prev ? { ...prev, diagnosis: e.target.value } : null)}
                      rows={3}
                      className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                      placeholder="أدخل التشخيص..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      خطة العلاج
                    </label>
                    <textarea
                      value={record.treatmentPlan || ''}
                      onChange={(e) => setEditingRecord(prev => prev ? { ...prev, treatmentPlan: e.target.value } : null)}
                      rows={3}
                      className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                      placeholder="أدخل خطة العلاج..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      ملاحظات إضافية
                    </label>
                    <textarea
                      value={record.notes || ''}
                      onChange={(e) => setEditingRecord(prev => prev ? { ...prev, notes: e.target.value } : null)}
                      rows={3}
                      className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                      placeholder="أدخل ملاحظات إضافية..."
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id={`completed-${record.id}`}
                      checked={record.isConsultationCompleted}
                      onChange={(e) => setEditingRecord(prev => prev ? { ...prev, isConsultationCompleted: e.target.checked } : null)}
                      className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary focus:ring-2"
                    />
                    <label htmlFor={`completed-${record.id}`} className="text-sm text-gray-700">
                      مكتمل
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="flex-1 py-3 px-6 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition-colors"
                    >
                      حفظ التغييرات
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingRecord(null)}
                      className="flex-1 py-3 px-6 border border-gray-300 rounded-xl text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                    >
                      إلغاء
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-heading font-semibold text-gray-900">{getRecordTypeLabel(record.serviceType)}</h3>
                      <p className="text-sm text-gray-500">
                        مريض: {record.patient?.name || 'غير معروف'} | {formatDate(record.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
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
                        عرض الملف
                      </a>
                    )}
                    <button
                      onClick={() => setEditingRecord(record)}
                      className="px-4 py-2 text-primary hover:text-primary/80 hover:bg-primary/5 rounded-lg transition-colors flex items-center gap-1"
                    >
                      <Edit3 className="w-4 h-4" />
                      تعديل
                    </button>
                    <button
                      onClick={() => onDeleteRecord(record.id, record.recordType || 'medical')}
                      className="px-4 py-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1"
                    >
                      <Trash2 className="w-4 h-4" />
                      حذف
                    </button>
                  </div>
                </div>
              )}

              {(record.diagnosis || record.treatmentPlan || record.notes) && !editingRecord && (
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
      )}
    </div>
  )
}

export default function DoctorDashboard() {
  return (
    <React.Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
      </div>
    }>
      <DoctorDashboardContent />
    </React.Suspense>
  )
}