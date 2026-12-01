'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input, Textarea } from '@/components/ui/Input'
import { MapPin, Phone, Mail, Clock, CheckCircle, Loader2, AlertCircle, CalendarX } from 'lucide-react'
import { cn } from '@/lib/utils'

const doctors = [
  { value: 'george-samir', label: 'Dr. George Samir' },
  { value: 'david-waleed', label: 'Dr. David Waleed' },
  { value: 'david-sarwat', label: 'Dr. David Sarwat' },
]

const services = [
  { value: 'physical-therapy', label: 'Physical Therapy', price: 400 },
  { value: 'rehabilitation', label: 'Rehabilitation', price: 500 },
  { value: 'sports-injury', label: 'Sports Injury Recovery', price: 500 },
  { value: 'post-surgical', label: 'Post-Surgical Rehabilitation', price: 400 },
  { value: 'pain-management', label: 'Pain Management', price: 400 },
  { value: 'posture', label: 'Posture & Alignment Therapy', price: 400 },
  { value: 'other', label: 'Other / Not Sure', price: 0 },
]

const contactInfo = [
  {
    icon: MapPin,
    title: 'Visit Us',
    details: 'Al Azarita, Alexandria, Egypt',
    link: 'https://maps.app.goo.gl/KEgVCPwcxCiVz5Zh8?g_st=ic',
    linkText: 'Get Directions',
  },
  {
    icon: Phone,
    title: 'Call Us',
    details: '+20 129 991 9376',
    link: 'tel:+201299919376',
    linkText: 'Call Now',
  },
  {
    icon: Mail,
    title: 'Email Us',
    details: 'steponeclinics@gmail.com',
    link: 'mailto:steponeclinics@gmail.com',
    linkText: 'Send Email',
  },
  {
    icon: Clock,
    title: 'Hours',
    details: 'Daily: 3:00 PM - 10:00 PM',
    linkText: null,
  },
]

export function Contact() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    age: '',
    injuryType: '',
    doctor: '',
    preferredDate: '',
    preferredTime: '',
    service: '',
    message: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false)
  const [selectedServicePrice, setSelectedServicePrice] = useState<number>(0)

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required'
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required'
    if (!formData.email.trim()) newErrors.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Please enter a valid email'
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required'
    if (!formData.doctor) newErrors.doctor = 'Please select a doctor'
    if (!formData.service) newErrors.service = 'Please select a service'
    if (!formData.preferredDate) newErrors.preferredDate = 'Please select a preferred date'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const checkAvailability = async (): Promise<boolean> => {
    if (!formData.doctor || !formData.preferredDate) return true

    setIsCheckingAvailability(true)
    try {
      const params = new URLSearchParams({
        doctor: formData.doctor,
        date: formData.preferredDate,
      })
      if (formData.preferredTime) {
        params.set('time', formData.preferredTime)
      }

      const response = await fetch(`/api/check-availability?${params.toString()}`)
      const data = await response.json()

      if (!data.available) {
        const timeStr = formData.preferredTime ? ` at ${formData.preferredTime}` : ''
        setErrors((prev) => ({
          ...prev,
          preferredDate: `This time slot is already booked${timeStr}. Please choose another time.`,
        }))
        return false
      }
      return true
    } catch {
      // If check fails, allow submission (server will validate)
      return true
    } finally {
      setIsCheckingAvailability(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return

    // Check availability before submitting
    const available = await checkAvailability()
    if (!available) {
      setSubmitStatus('error')
      return
    }

    setIsSubmitting(true)
    setSubmitStatus('idle')

    let patientId = ''

    // Submit to API for booking record first
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      const data = await res.json()
      if (data.success && data.patientId) {
        patientId = data.patientId
      }
    } catch {
      // Silently fail API submission
    }

    // Primary action: send via WhatsApp
    sendViaWhatsApp(patientId)

    setIsSubmitting(false)
    setSubmitStatus('success')
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      age: '',
      injuryType: '',
      doctor: '',
      preferredDate: '',
      preferredTime: '',
      service: '',
      message: '',
    })
  }

  const sendViaWhatsApp = (patientId: string) => {
    const doctorName = doctors.find((d) => d.value === formData.doctor)?.label || 'لم يتم الاختيار'
    const paymentLink = process.env.NEXT_PUBLIC_PAYMENT_LINK ?? 'رابط الدفع غير مضاف بعد'
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
    const patientLink = patientId ? `${baseUrl}/doctor?patientId=${patientId}` : ''

    const text = [
      '🏥 Appointment Request — STEP ONE CLINICS',
      '',
      `الاسم: ${formData.firstName} ${formData.lastName}`,
      `الهاتف: ${formData.phone}`,
      `البريد الإلكتروني: ${formData.email}`,
      formData.age ? `العمر: ${formData.age}` : '',
      `الدكتور المختار: ${doctorName}`,
      formData.injuryType ? `الحالة / الإصابة: ${formData.injuryType}` : '',
      `الخدمة المطلوبة: ${formData.service}`,
      `التاريخ المفضل: ${formData.preferredDate}`,
      formData.preferredTime ? `الوقت المفضل: ${formData.preferredTime}` : '',
      formData.message ? `ملاحظات إضافية: ${formData.message}` : '',
      '',
      patientId ? `🔗 رابط المريض: ${patientLink}` : '',
      '',
      '💳 لتأكيد الحجز، يرجى الدفع عبر الرابط التالي:',
      paymentLink,
      '',
      'رقم العيادة: +20 129 991 9376',
      'الموقع: الأزاريطة - الإسكندرية',
    ]
      .filter(Boolean)
      .join('\n')
    window.open(`https://wa.me/201299919376?text=${encodeURIComponent(text)}`, '_blank')
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
    // Reset price when service is cleared
    if (name === 'service' && !value) {
      setSelectedServicePrice(0)
    }
  }

  // Set min date to today
  const today = new Date().toISOString().split('T')[0]

  return (
    <section id="contact" className="section bg-white" aria-labelledby="contact-heading">
      <div className="container">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="badge badge-primary mb-4">Contact & Appointments</span>
          <h2 id="contact-heading" className="heading-2 mb-4">
            Ready to Take Your <span className="text-gradient">First Step</span>?
          </h2>
          <p className="text-lead">
            Book your appointment today and start your journey toward recovery. Our team is here to answer any questions and help you find the right care.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact Info */}
          <div>
            <Card className="h-full">
              <CardHeader>
                <CardTitle>Get In Touch</CardTitle>
                <CardDescription>
                  Multiple ways to connect with our team. Choose what works best for you.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                {contactInfo.map((item, index) => (
                  <div key={item.title} className="flex gap-4" style={{ animationDelay: `${index * 100}ms` }}>
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-6 h-6 text-primary" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-heading text-heading-sm text-primary mb-1">{item.title}</h3>
                      <address className="not-italic text-body text-muted-foreground whitespace-pre-line mb-2">
                        {item.details}
                      </address>
                      {item.link && (
                        <a
                          href={item.link}
                          className="inline-flex items-center gap-1 text-body-sm font-medium text-primary hover:text-primary/80 transition-colors"
                        >
                          {item.linkText}
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                          </svg>
                        </a>
                      )}
                    </div>
                  </div>
                ))}

                {/* Emergency/After hours note */}
                <div className="p-4 rounded-lg bg-accent/10 border border-accent/20">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center flex-shrink-0">
                      <CheckCircle className="w-5 h-5 text-white" aria-hidden="true" />
                    </div>
                    <div>
                      <h4 className="font-heading text-heading-sm text-accent mb-1">Same-Week Appointments Available</h4>
                      <p className="text-body-sm text-accent/80">
                        Most new patients are seen within 48 hours. No physician referral needed for most insurance plans.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Appointment Form */}
          <div>
            <Card className="h-full">
              <CardHeader>
                <CardTitle>Book an Appointment</CardTitle>
                <CardDescription>
                  Fill out the form below and our team will confirm your appointment within 24 hours.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {submitStatus === 'success' && (
                  <div className="mb-6 p-4 rounded-lg bg-green-50 border border-green-200 animate-fade-in" role="alert">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" aria-hidden="true" />
                      <div>
                        <h4 className="font-heading text-heading-sm text-green-800">Appointment Request Submitted!</h4>
                        <p className="text-body-sm text-green-700">
                          Thank you! Our scheduling team will contact you within 24 hours to confirm your appointment.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {submitStatus === 'error' && (
                  <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 animate-fade-in" role="alert">
                    <div className="flex items-center gap-3">
                      <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" aria-hidden="true" />
                      <div>
                        <h4 className="font-heading text-heading-sm text-red-800">Unable to Submit</h4>
                        <p className="text-body-sm text-red-700">
                          The selected time slot may no longer be available. Please try another time.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div className="grid md:grid-cols-2 gap-5">
                    <Input
                      label="First Name *"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      error={errors.firstName}
                      placeholder="John"
                      required
                      autoComplete="given-name"
                    />
                    <Input
                      label="Last Name *"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      error={errors.lastName}
                      placeholder="Doe"
                      required
                      autoComplete="family-name"
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-5">
                    <Input
                      label="Email *"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      error={errors.email}
                      placeholder="john.doe@email.com"
                      required
                      autoComplete="email"
                    />
                    <Input
                      label="Phone *"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      error={errors.phone}
                      placeholder="(555) 123-4567"
                      required
                      autoComplete="tel"
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-5">
                    <Input
                      label="Age"
                      name="age"
                      type="number"
                      min="1"
                      value={formData.age}
                      onChange={handleChange}
                      placeholder="e.g. 35"
                    />
                    <div>
                      <label htmlFor="doctor" className="label">
                        Preferred Doctor *
                      </label>
                      <select
                        id="doctor"
                        name="doctor"
                        value={formData.doctor}
                        onChange={handleChange}
                        className={cn('input', errors.doctor && 'border-red-500 focus:border-red-500 focus:ring-red-500/20')}
                        aria-invalid={errors.doctor ? 'true' : 'false'}
                        required
                      >
                        <option value="">Select a doctor</option>
                        {doctors.map((d) => (
                          <option key={d.value} value={d.value}>{d.label}</option>
                        ))}
                      </select>
                      {errors.doctor && (
                        <p className="mt-1.5 text-sm text-red-600" role="alert">{errors.doctor}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="injuryType" className="label">
                      Condition / Injury Type
                    </label>
                    <select
                      id="injuryType"
                      name="injuryType"
                      value={formData.injuryType}
                      onChange={handleChange}
                      className="input"
                    >
                      <option value="">Select if applicable</option>
                      <option value="back-pain">Back / Neck Pain</option>
                      <option value="knee">Knee Injury</option>
                      <option value="shoulder">Shoulder Injury</option>
                      <option value="sports">Sports Injury</option>
                      <option value="post-surgery">Post-Surgery Recovery</option>
                      <option value="neurological">Neurological Condition</option>
                      <option value="posture">Posture / Alignment</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div className="grid md:grid-cols-2 gap-5">
                    <Input
                      label="Preferred Date *"
                      name="preferredDate"
                      type="date"
                      value={formData.preferredDate}
                      onChange={handleChange}
                      error={errors.preferredDate}
                      required
                      min={today}
                    />
                    <Input
                      label="Preferred Time"
                      name="preferredTime"
                      type="time"
                      min="15:00"
                      max="22:00"
                      value={formData.preferredTime}
                      onChange={handleChange}
                      placeholder="10:00 AM"
                    />
                  </div>

                  <div>
                    <label htmlFor="service" className="label">
                      Service Needed *
                    </label>
                    <select
                      id="service"
                      name="service"
                      value={formData.service}
                      onChange={(e) => {
                        handleChange(e)
                        const selected = services.find(s => s.value === e.target.value)
                        setSelectedServicePrice(selected?.price || 0)
                      }}
                      className={cn('input', errors.service && 'border-red-500 focus:border-red-500 focus:ring-red-500/20')}
                      aria-invalid={errors.service ? 'true' : 'false'}
                      required
                    >
                      <option value="">Select a service</option>
                      {services.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label} - {s.price > 0 ? s.price + ' ج.م' : 'السعر حسب الحالة'}
                        </option>
                      ))}
                    </select>
                    {errors.service && (
                      <p className="mt-1.5 text-sm text-red-600" role="alert">{errors.service}</p>
                    )}
                    {selectedServicePrice > 0 && (
                      <div className="mt-2 p-3 bg-primary/5 rounded-lg flex items-center justify-between">
                        <span className="text-sm text-primary font-medium">سعر الجلسة:</span>
                        <span className="text-lg font-bold text-primary">{selectedServicePrice} ج.م</span>
                      </div>
                    )}
                  </div>

                  <Textarea
                    label="Additional Information"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell us about your condition, goals, or any specific concerns..."
                    rows={4}
                    hint="Optional: Help us prepare for your visit by sharing relevant details."
                  />

                  <button
                    type="submit"
                    disabled={isSubmitting || isCheckingAvailability}
                    className="w-full h-12 rounded-[10px] bg-[#10466F] text-white font-heading font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#0e3a5d] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10466F] focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isCheckingAvailability && (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                        Checking availability...
                      </>
                    )}
                    {isSubmitting && !isCheckingAvailability && (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                        Sending...
                      </>
                    )}
                    {!isSubmitting && !isCheckingAvailability && (
                      <>
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                        </svg>
                        Send Appointment via WhatsApp
                      </>
                    )}
                  </button>

                  <p className="text-center text-caption text-muted-foreground">
                    By submitting this form, you agree to our{' '}
                    <a href="#" className="text-primary hover:underline">Privacy Policy</a>
                    {' '}and consent to being contacted regarding your appointment.
                  </p>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Insurance Note */}
        <div className="mt-16">
          <Card variant="elevated" className="bg-gradient-to-r from-primary via-secondary to-accent text-white">
            <CardContent className="p-8 md:p-12">
              <div className="grid md:grid-cols-3 gap-8 items-center text-center">
                <div>
                  <svg className="w-12 h-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <h3 className="font-heading text-heading-md mb-2">We Accept Most Insurance</h3>
                  <p className="text-body text-white/90">In-network with major providers. We verify benefits before your first visit.</p>
                </div>
                <div className="border-x border-white/20 my-4 md:my-0">
                  <svg className="w-12 h-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h3 className="font-heading text-heading-md mb-2">No Referral Needed</h3>
                  <p className="text-body text-white/90">Direct access to physical therapy in most cases. We'll handle the paperwork.</p>
                </div>
                <div>
                  <svg className="w-12 h-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <h3 className="font-heading text-heading-md mb-2">Flexible Payment Options</h3>
                  <p className="text-body text-white/90">Self-pay rates available. HSA/FSA accepted. Payment plans for extended care.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}