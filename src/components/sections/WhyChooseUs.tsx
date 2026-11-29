'use client'

import { Card, CardContent } from '@/components/ui/Card'
import {
  Stethoscope,
  Calendar,
  MapPin,
  MessageSquare,
  GraduationCap,
  Trophy,
  Clock,
  ShieldCheck,
} from 'lucide-react'

const reasons = [
  {
    icon: Stethoscope,
    title: 'Licensed Experts',
    description: 'All our therapists hold advanced degrees and certifications with 10+ years average clinical experience.',
  },
  {
    icon: Calendar,
    title: 'Same-Week Appointments',
    description: 'We prioritize timely access to care. Most new patients are seen within 48 hours of contacting us.',
  },
  {
    icon: MapPin,
    title: 'Convenient Location',
    description: 'Centrally located with ample parking, ground-floor access, and proximity to public transportation.',
  },
  {
    icon: MessageSquare,
    title: 'Direct Communication',
    description: 'Direct access to your therapist between sessions via our secure patient portal for questions and guidance.',
  },
  {
    icon: GraduationCap,
    title: 'Continuing Education',
    description: 'Our team completes 50+ hours of advanced training annually to stay at the forefront of rehabilitation science.',
  },
  {
    icon: Trophy,
    title: 'Proven Outcomes',
    description: '98% patient satisfaction rate with measurable functional improvements documented at every milestone.',
  },
  {
    icon: Clock,
    title: 'Extended Hours',
    description: 'Early morning, evening, and Saturday appointments available to fit your busy schedule.',
  },
  {
    icon: ShieldCheck,
    title: 'Insurance Accepted',
    description: 'We work with most major insurance plans and offer transparent self-pay options with no surprises.',
  },
]

const stats = [
  { value: '15,000+', label: 'Patients Treated' },
  { value: '98%', label: 'Satisfaction Rate' },
  { value: '50+', label: 'Conditions Treated' },
  { value: '15+', label: 'Years Experience' },
]

export function WhyChooseUs() {
  return (
    <section id="why-choose-us" className="section bg-white" aria-labelledby="why-choose-heading">
      <div className="container">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="badge badge-primary mb-4">Why Choose Us</span>
          <h2 id="why-choose-heading" className="heading-2 mb-4">
            The STEP ONE <span className="text-gradient">Difference</span>
          </h2>
          <p className="text-lead">
            We don't just treat symptoms—we partner with you for lasting results. Here's what sets our approach apart.
          </p>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
          {stats.map((stat, index) => (
            <div key={stat.label} className="text-center p-6 rounded-xl bg-gradient-to-br from-primary/5 to-secondary/5" style={{ animationDelay: `${index * 100}ms` }}>
              <div className="font-heading text-display-md text-primary mb-1">{stat.value}</div>
              <div className="text-body text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Reasons Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {reasons.map((reason, index) => (
            <Card
              key={reason.title}
              variant="interactive"
              className="group text-center p-6"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardContent className="p-0">
                <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all duration-DEFAULT">
                  <reason.icon className="w-7 h-7 text-primary group-hover:text-white transition-colors duration-DEFAULT" aria-hidden="true" />
                </div>
                <h3 className="font-heading text-heading-sm text-primary mb-2">{reason.title}</h3>
                <p className="text-body-sm text-muted-foreground">{reason.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}