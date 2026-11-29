'use client'

import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { GraduationCap, Award, Briefcase, UserCheck } from 'lucide-react'

const teamMembers = [
  {
    name: "Dr. George Samir",
    role: "Physical Therapist",
    bio: "Dedicated physical therapist providing personalized rehabilitation care with a focus on movement and recovery.",
    credentials: ["Doctor of Physical Therapy"],
    specialties: ["Physical Therapy", "Rehabilitation"],
    image: '/images/1.jpg',
  },
  {
    name: "Dr. David Waleed",
    role: "Physical Therapist",
    bio: "Committed to helping patients regain movement and improve quality of life through evidence-based treatment.",
    credentials: ["Doctor of Physical Therapy"],
    specialties: ["Physical Therapy", "Rehabilitation"],
    image: '/images/2.jpg',
  },
  {
    name: "Dr. David Sarwat",
    role: "Physical Therapist",
    bio: "Experienced in musculoskeletal rehabilitation and patient-centered care for optimal recovery outcomes.",
    credentials: ["Doctor of Physical Therapy"],
    specialties: ["Physical Therapy", "Rehabilitation"],
    image: '/images/3.jpg',
  },
]

export function Team() {
  return (
    <section id="team" className="section bg-muted/30" aria-labelledby="team-heading">
      <div className="container">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="badge badge-primary mb-4">Our Team</span>
          <h2 id="team-heading" className="heading-2 mb-4">
            Meet Your <span className="text-gradient">Care Team</span>
          </h2>
          <p className="text-lead">
            Highly trained, deeply compassionate, and committed to your recovery. Every team member holds advanced certifications and brings years of specialized experience.
          </p>
        </div>

        {/* Team Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {teamMembers.map((member, index) => (
            <Card
              key={member.name}
              variant="interactive"
              className="group overflow-hidden"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="relative aspect-[3/4] bg-gradient-to-br from-primary/10 via-secondary/5 to-accent/10 overflow-hidden">
                {member.image ? (
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center">
                      <svg className="w-12 h-12 text-primary/50" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M24 20.993V24H0v-2.996A14.977 14.977 0 0112.004 15c4.904 0 9.26 2.354 11.996 5.993zM16.002 8.999a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                    </div>
                  </div>
                )}
                {/* Role badge */}
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="inline-block px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm text-body-sm font-medium text-primary shadow-card">
                    {member.role}
                  </span>
                </div>
              </div>

              <CardContent className="p-6">
                <h3 className="font-heading text-heading-md text-primary mb-1">{member.name}</h3>
                <p className="text-body-sm text-muted-foreground mb-4">{member.bio}</p>

                {/* Credentials */}
                <div className="flex flex-wrap gap-2 mb-4" role="list" aria-label="Credentials">
                  {member.credentials.map((cred) => (
                    <span key={cred} className="px-2 py-1 rounded bg-primary/10 text-primary text-caption font-medium">
                      {cred}
                    </span>
                  ))}
                </div>

                {/* Specialties */}
                <div className="flex flex-wrap gap-2" role="list" aria-label="Specialties">
                  {member.specialties.map((spec) => (
                    <span key={spec} className="px-2 py-1 rounded bg-accent/10 text-accent text-caption">
                      {spec}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center">
          <p className="text-body text-muted-foreground mb-6">
            Ready to work with our expert team? Schedule your initial evaluation today.
          </p>
          <Button size="lg" variant="primary" asChild>
            <a href="#contact">Book Your Appointment</a>
          </Button>
        </div>
      </div>
    </section>
  )
}