'use client'

import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { CheckCircle, Target, Heart, Users, Award, Zap } from 'lucide-react'

const features = [
  {
    icon: Target,
    title: 'Patient-Centered Care',
    description: 'Every treatment plan is tailored to your unique needs, goals, and lifestyle. We listen first, then design your path to recovery.',
  },
  {
    icon: Heart,
    title: 'Evidence-Based Practice',
    description: 'Our therapies are grounded in the latest research and clinical guidelines, ensuring you receive the most effective treatments available.',
  },
  {
    icon: Users,
    title: 'Expert Team',
    description: 'Licensed physical therapists with advanced certifications in orthopedics, sports medicine, and neurological rehabilitation.',
  },
  {
    icon: Award,
    title: 'Holistic Approach',
    description: 'We treat the whole person, not just the injury. Our comprehensive care addresses movement, strength, and long-term wellness.',
  },
  {
    icon: Zap,
    title: 'Modern Facility',
    description: 'State-of-the-art equipment and technology in a welcoming environment designed to support your healing journey.',
  },
  {
    icon: CheckCircle,
    title: 'Measurable Results',
    description: 'Regular progress assessments and outcome tracking ensure you\'re always moving forward toward your recovery goals.',
  },
]

const values = [
  {
    title: 'Movement',
    description: 'We believe movement is medicine. Every session is designed to restore your body\'s natural ability to move freely and without pain.',
  },
  {
    title: 'Recovery',
    description: 'Recovery is a journey, not a destination. We\'re committed to guiding you through every step with expertise and compassion.',
  },
  {
    title: 'Progress',
    description: 'Small steps lead to big changes. We celebrate every milestone and continuously adapt your plan for optimal outcomes.',
  },
]

export function About() {
  return (
    <section id="about" className="section bg-white" aria-labelledby="about-heading">
      <div className="container">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="badge badge-primary mb-4">About STEP ONE</span>
          <h2 id="about-heading" className="heading-2 mb-4">
            Your Partners in <span className="text-gradient">Recovery & Movement</span>
          </h2>
          <p className="text-lead">
            Founded on the belief that every recovery journey begins with a single step. We combine clinical excellence with genuine care to help you reclaim your movement and quality of life.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
          {features.map((feature, index) => (
            <Card key={feature.title} variant="interactive" className="group">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-white transition-all duration-DEFAULT">
                  <feature.icon className="w-6 h-6 text-primary group-hover:text-white transition-colors duration-DEFAULT" aria-hidden="true" />
                </div>
                <h3 className="font-heading text-heading-sm text-primary mb-2">{feature.title}</h3>
                <p className="text-body text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Values Section */}
        <div className="grid lg:grid-cols-3 gap-8">
          {values.map((value, index) => (
            <div key={value.title} className="relative pl-12">
              <div className="absolute left-0 top-0 w-1 h-full bg-gradient-to-b from-primary via-secondary to-accent rounded-full" />
              <h3 className="font-heading text-heading-md text-primary mb-3">{value.title}</h3>
              <p className="text-body text-muted-foreground">{value.description}</p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-16 text-center">
          <Button size="lg" variant="primary" asChild>
            <a href="#contact">Start Your Recovery Journey</a>
          </Button>
        </div>
      </div>
    </section>
  )
}