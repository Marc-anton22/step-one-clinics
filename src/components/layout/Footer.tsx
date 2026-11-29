import Link from 'next/link'
import { Instagram, MapPin, Phone, Mail, Clock } from 'lucide-react'

const footerLinks = {
  clinic: [
    { name: 'About Us', href: '/#about' },
    { name: 'Our Services', href: '/#services' },
    { name: 'Our Team', href: '/#team' },
    { name: 'Book Appointment', href: '/#contact' },
  ],
  services: [
    { name: 'Physical Therapy', href: '/#services' },
    { name: 'Sports Rehabilitation', href: '/#services' },
    { name: 'Post-Surgical Recovery', href: '/#services' },
    { name: 'Pain Management', href: '/#services' },
  ],
  resources: [
    { name: 'Patient Forms', href: '#' },
    { name: 'Insurance & Billing', href: '#' },
    { name: 'FAQ', href: '#' },
    { name: 'Blog', href: '#' },
  ],
}

const contactInfo = {
  address: 'Al Azarita, Alexandria, Egypt',
  phone: '+20 129 991 9376',
  email: 'steponeclinics@gmail.com',
  hours: 'Daily: 3:00 PM - 10:00 PM',
}

const socialLinks = [
  { name: 'Instagram', icon: Instagram, href: 'https://www.instagram.com/steponeclinics?hvrq=MXNmNzNpc3lpbmR2bw==' },
  { name: 'WhatsApp', icon: Phone, href: 'https://wa.me/201299919376' },
]

export function Footer() {
  return (
    <footer className="bg-primary text-white" role="contentinfo">
      <div className="container py-16 lg:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 font-heading font-bold text-heading-md mb-6" aria-label="STEP ONE CLINICS - Home">
              <svg className="w-8 h-8 text-white" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <circle cx="32" cy="32" r="30" stroke="white" strokeWidth="2"/>
                <path d="M32 14V32L42 40" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M22 32C22 32 26 26 32 26C38 26 42 32 42 32" stroke="#20A6A2" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="32" cy="46" r="4" fill="#087F89"/>
              </svg>
              <span>STEP ONE</span>
            </Link>
            <p className="text-body text-white/80 mb-6 max-w-xs leading-relaxed">
              Every recovery starts with one step. Modern physical therapy and rehabilitation clinic providing personalized care for movement, recovery, and progress.
            </p>
            <div className="flex gap-4">
              {socialLinks.map(({ name, icon: Icon, href }) => (
                <a
                  key={name}
                  href={href}
                  className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:bg-white/20 hover:text-white transition-all duration-fast"
                  aria-label={name}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-heading text-heading-sm mb-4">Quick Links</h3>
            <nav aria-label="Quick links">
              <ul className="space-y-3">
                {footerLinks.clinic.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-body text-white/80 hover:text-accent transition-colors duration-fast"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-heading text-heading-sm mb-4">Our Services</h3>
            <nav aria-label="Services">
              <ul className="space-y-3">
                {footerLinks.services.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-body text-white/80 hover:text-accent transition-colors duration-fast"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-heading text-heading-sm mb-4">Contact Us</h3>
            <address className="not-italic space-y-4 text-body text-white/80">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" aria-hidden="true" />
                <span>{contactInfo.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-accent flex-shrink-0" aria-hidden="true" />
                <a href={`tel:${contactInfo.phone}`} className="hover:text-accent transition-colors duration-fast">{contactInfo.phone}</a>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-accent flex-shrink-0" aria-hidden="true" />
                <a href={`mailto:${contactInfo.email}`} className="hover:text-accent transition-colors duration-fast">{contactInfo.email}</a>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" aria-hidden="true" />
                <pre className="whitespace-pre-wrap">{contactInfo.hours}</pre>
              </div>
            </address>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-body-sm text-white/60">
            © {new Date().getFullYear()} STEP ONE CLINICS. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-body-sm text-white/60">
            <Link href="#" className="hover:text-accent transition-colors duration-fast">Privacy Policy</Link>
            <Link href="#" className="hover:text-accent transition-colors duration-fast">Terms of Service</Link>
            <Link href="#" className="hover:text-accent transition-colors duration-fast">Accessibility</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}