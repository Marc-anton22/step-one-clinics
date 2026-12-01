'use client'

import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import {
  Dumbbell,
  Brain,
  HeartPulse,
  Bone,
  Footprints,
  Baby,
  Briefcase,
  Shield,
  Sparkles,
} from 'lucide-react'

const services = [
  {
    icon: Dumbbell,
    title: 'Physical Therapy & Rehabilitation',
    description: 'Comprehensive movement-based rehabilitation for injuries, post-surgical recovery, and chronic pain management.',
    features: ['Joint & muscle rehab', 'Post-surgical recovery', 'Chronic pain management', 'Strength training'],
    price: 400,
    color: 'primary',
  },
  {
    icon: Brain,
    title: 'Neurological Physical Therapy',
    description: 'Specialized therapy for stroke, Parkinson\'s, balance disorders, and vestibular conditions.',
    features: ['Stroke recovery', 'Balance training', 'Gait retraining', 'Fall prevention'],
    price: 500,
    color: 'secondary',
  },
  {
    icon: HeartPulse,
    title: 'Sports Injury Recovery',
    description: 'Care for athletes of all levels — injury prevention, performance optimization, and return-to-sport.',
    features: ['Injury prevention', 'Return-to-sport testing', 'Performance enhancement', 'Concussion management'],
    price: 500,
    color: 'accent',
  },
  {
    icon: Bone,
    title: 'Spine & Back Care',
    description: 'Evidence-based treatment for acute and chronic back pain, neck pain, sciatica, and spinal conditions.',
    features: ['Manual therapy', 'Core stabilization', 'Postural correction', 'Ergonomic assessment'],
    price: 400,
    color: 'teal',
  },
  {
    icon: Footprints,
    title: 'Pediatric Physical Therapy',
    description: 'Gentle, play-based therapy for children with developmental delays, torticollis, and gross motor challenges.',
    features: ['Developmental milestones', 'Torticollis treatment', 'Gross motor skills', 'Family education'],
    price: 400,
    color: 'turquoise',
  },
  {
    icon: Briefcase,
    title: 'Work Injury & Ergonomics',
    description: 'Workers\' rehabilitation, functional capacity evaluations, and workplace ergonomic assessments.',
    features: ['Work conditioning', 'FCE testing', 'Ergonomic assessments', 'Return-to-work programs'],
    price: 800,
    color: 'navy',
  },
]

const serviceColors = {
  primary: 'bg-primary/10 text-primary',
  secondary: 'bg-secondary/10 text-secondary',
  accent: 'bg-accent/10 text-accent',
  teal: 'bg-teal/10 text-teal',
  turquoise: 'bg-turquoise/10 text-turquoise',
  navy: 'bg-navy/10 text-navy',
}

export function Services() {
  return (
    <section id="services" className="section bg-muted/30" aria-labelledby="services-heading">
      <div className="container">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="badge badge-primary mb-4">Our Services</span>
          <h2 id="services-heading" className="heading-2 mb-4">
            Comprehensive <span className="text-gradient">Rehabilitation Care</span>
          </h2>
          <p className="text-lead">
            From injury recovery to performance optimization, our specialized programs are designed to meet you where you are and take you where you want to go.
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {services.map((service, index) => (
            <Card
              key={service.title}
              variant="interactive"
              className="group overflow-hidden"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="relative h-48 bg-gradient-to-br from-primary/5 via-white to-white">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className={cn('w-16 h-16 rounded-xl flex items-center justify-center', serviceColors[service.color as keyof typeof serviceColors])}>
                    <service.icon className="w-8 h-8" aria-hidden="true" />
                  </div>
                </div>
                {/* Decorative accent line */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-secondary to-accent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
              <CardContent className="p-6">
                <h3 className="font-heading text-heading-md text-primary mb-3">{service.title}</h3>
                <p className="text-body text-muted-foreground mb-4">{service.description}</p>
                <ul className="space-y-2 mb-6" role="list">
                  {service.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-body-sm text-muted-foreground">
                      <svg className="w-4 h-4 text-accent flex-shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      {feature}
                    </li>
                  ))}
                </ul>
                <div className="flex items-center justify-between mb-6 pt-4 border-t border-gray-100">
                  <span className="text-heading-md font-bold text-primary">{service.price} ج.م</span>
                  <span className="text-body-sm text-muted-foreground">للجلسة</span>
                </div>
                <Button variant="outline" className="w-full" asChild>
                  <a href="#contact">Learn More →</a>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Additional Services Note */}
        <div className="text-center">
          <p className="text-body text-muted-foreground mb-6">
            Don't see your specific condition? We treat a wide range of musculoskeletal and neurological conditions.
          </p>
          <Button variant="primary" size="lg" asChild>
            <a href="#contact">Contact Us to Discuss Your Needs</a>
          </Button>
        </div>
      </div>
    </section>
  )
}