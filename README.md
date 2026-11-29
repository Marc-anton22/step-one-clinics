# STEP ONE CLINICS - Professional Website

A modern, accessible, and fully responsive website for STEP ONE CLINICS physical therapy & rehabilitation clinic, built with Next.js 14, TypeScript, and Tailwind CSS.

## Design System

Based on the official STEP ONE CLINICS Visual Identity:

### Brand Colors
- **Deep Navy** `#10466F` - Primary brand color (45% usage)
- **Teal** `#087F89` - Secondary color (30% usage)
- **Turquoise** `#20A6A2` - Accent color (15% usage)
- **White** `#FFFFFF` - Main background (10% usage)

### Typography
- **Headings**: Montserrat Bold/SemiBold
- **Body**: Inter Regular/Medium
- **Buttons**: Montserrat SemiBold
- **Arabic**: Alexandria (Bold/Regular/SemiBold)

### Design Principles
- Modern Medical Minimalism
- Generous white space
- Rounded cards (14-18px radius)
- Subtle shadows
- Clean geometric layouts
- Smooth curves inspired by movement
- Thin-line medical icons

## Project Structure

```
step-one-clinics/
├── src/
│   ├── app/
│   │   ├── globals.css       # Global styles & Tailwind imports
│   │   ├── layout.tsx        # Root layout with metadata
│   │   └── page.tsx          # Homepage composition
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx    # Navigation header
│   │   │   └── Footer.tsx    # Site footer
│   │   ├── sections/
│   │   │   ├── Hero.tsx      # Hero section with CTA
│   │   │   ├── About.tsx     # About STEP ONE
│   │   │   ├── Services.tsx  # Services grid
│   │   │   ├── WhyChooseUs.tsx # Differentiators
│   │   │   ├── Team.tsx      # Team members
│   │   │   └── Contact.tsx   # Contact form & info
│   │   └── ui/
│   │       ├── Button.tsx    # Button components
│   │       ├── Card.tsx      # Card components
│   │       └── Input.tsx     # Form inputs
│   └── lib/
│       └── utils.ts          # Utility functions
├── tailwind.config.ts        # Tailwind configuration with design tokens
├── package.json
├── tsconfig.json
└── next.config.js
```

## Getting Started

### Prerequisites
- Node.js 18.17 or later
- npm, yarn, pnpm, or bun

### Installation

```bash
# Navigate to project directory
cd step-one-clinics

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## Features

### Sections
1. **Hero** - Compelling headline, dual CTA, trust indicators, animated stats
2. **About** - Mission, values, feature highlights
3. **Services** - 6 service categories with features
4. **Why Choose Us** - 8 differentiators with stats bar
5. **Team** - 6 licensed therapists with credentials
6. **Contact** - Contact info, appointment form, insurance info

### Accessibility
- Semantic HTML5
- ARIA labels and roles
- Focus-visible styles
- Skip to main content link
- Color contrast compliance (WCAG AA)
- Keyboard navigation
- Screen reader support

### Responsive Design
- Mobile-first approach
- Breakpoints: 640px, 768px, 1024px, 1280px
- Fluid typography using clamp()
- Flexible grid layouts

### Performance
- Next.js 14 App Router
- Optimized fonts with next/font
- Component-based architecture
- Minimal bundle size

## Customization

### Colors
Edit `tailwind.config.ts` to modify the color palette:

```typescript
colors: {
  brand: {
    navy: '#10466F',
    teal: '#087F89',
    turquoise: '#20A6A2',
  }
}
```

### Content
Update component files in `src/components/sections/` to modify text, images, and data.

### Fonts
The project uses Google Fonts (Montserrat, Inter) via `next/font`. To add Arabic fonts, update `layout.tsx` with the Alexandria font.

## Deployment

### Vercel (Recommended)
```bash
npm run build
vercel deploy
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## Browser Support
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License
Private - STEP ONE CLINICS

---

Built with Next.js, TypeScript, Tailwind CSS, and the ui-ux-pro-max design system.