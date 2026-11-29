import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // STEP ONE Brand Colors
        brand: {
          navy: {
            DEFAULT: '#10466F',
            light: '#1a5a8a',
            dark: '#0a3352',
          },
          teal: {
            DEFAULT: '#087F89',
            light: '#0a9aa5',
            dark: '#06666e',
          },
          turquoise: {
            DEFAULT: '#20A6A2',
            light: '#3bc0bc',
            dark: '#1a8a86',
          },
          white: '#FFFFFF',
        },
        // Semantic color aliases
        primary: {
          DEFAULT: '#10466F',
          foreground: '#FFFFFF',
        },
        secondary: {
          DEFAULT: '#087F89',
          foreground: '#FFFFFF',
        },
        accent: {
          DEFAULT: '#20A6A2',
          foreground: '#10466F',
        },
        background: '#FFFFFF',
        foreground: '#10466F',
        muted: {
          DEFAULT: '#F0F4F7',
          foreground: '#4A5A6A',
        },
        card: {
          DEFAULT: '#FFFFFF',
          foreground: '#10466F',
        },
        border: '#E0E7ED',
        ring: '#20A6A2',
      },
      fontFamily: {
        // English fonts
        heading: ['Montserrat', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        button: ['Montserrat', 'system-ui', 'sans-serif'],
        // Arabic fonts (fallback to system for now)
        arabicHeading: ['Alexandria', 'system-ui', 'sans-serif'],
        arabicBody: ['Alexandria', 'system-ui', 'sans-serif'],
        arabicButton: ['Alexandria', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        // Type scale following Elements of Typographic Style
        'display-xl': ['clamp(3rem, 8vw, 5rem)', { lineHeight: '1.1', letterSpacing: '-0.02em', fontWeight: '700' }],
        'display-lg': ['clamp(2.5rem, 6vw, 4rem)', { lineHeight: '1.15', letterSpacing: '-0.015em', fontWeight: '700' }],
        'display-md': ['clamp(2rem, 5vw, 3rem)', { lineHeight: '1.2', letterSpacing: '-0.01em', fontWeight: '600' }],
        'display-sm': ['clamp(1.5rem, 4vw, 2.25rem)', { lineHeight: '1.25', letterSpacing: '-0.005em', fontWeight: '600' }],
        'heading-xl': ['clamp(1.75rem, 3vw, 2.5rem)', { lineHeight: '1.3', fontWeight: '600' }],
        'heading-lg': ['clamp(1.5rem, 2.5vw, 2rem)', { lineHeight: '1.35', fontWeight: '600' }],
        'heading-md': ['clamp(1.25rem, 2vw, 1.5rem)', { lineHeight: '1.4', fontWeight: '600' }],
        'heading-sm': ['clamp(1.125rem, 1.5vw, 1.25rem)', { lineHeight: '1.45', fontWeight: '600' }],
        'body-lg': ['1.125rem', { lineHeight: '1.7', fontWeight: '400' }],
        'body': ['1rem', { lineHeight: '1.7', fontWeight: '400' }],
        'body-sm': ['0.875rem', { lineHeight: '1.6', fontWeight: '400' }],
        'caption': ['0.8125rem', { lineHeight: '1.5', fontWeight: '400' }],
        'button': ['1rem', { lineHeight: '1.5', fontWeight: '600' }],
        'button-sm': ['0.875rem', { lineHeight: '1.5', fontWeight: '600' }],
      },
      spacing: {
        // 8px base spacing scale
        '0': '0',
        '1': '0.25rem',   // 4px
        '2': '0.5rem',    // 8px
        '3': '0.75rem',   // 12px
        '4': '1rem',      // 16px
        '5': '1.25rem',   // 20px
        '6': '1.5rem',    // 24px
        '7': '1.75rem',   // 28px
        '8': '2rem',      // 32px
        '9': '2.25rem',   // 36px
        '10': '2.5rem',   // 40px
        '12': '3rem',     // 48px
        '14': '3.5rem',   // 56px
        '16': '4rem',     // 64px
        '20': '5rem',     // 80px
        '24': '6rem',     // 96px
        '28': '7rem',     // 112px
        '32': '8rem',     // 128px
      },
      borderRadius: {
        'none': '0',
        'sm': '0.375rem',   // 6px
        'DEFAULT': '0.5rem', // 8px
        'md': '0.625rem',   // 10px
        'lg': '0.875rem',   // 14px
        'xl': '1rem',       // 16px
        '2xl': '1.125rem',  // 18px
        'full': '9999px',
      },
      boxShadow: {
        'subtle': '0 1px 3px 0 rgb(16 70 111 / 0.08), 0 1px 2px -1px rgb(16 70 111 / 0.08)',
        'card': '0 4px 16px -4px rgb(16 70 111 / 0.12), 0 2px 8px -2px rgb(16 70 111 / 0.08)',
        'card-hover': '0 12px 32px -8px rgb(16 70 111 / 0.16), 0 4px 16px -4px rgb(16 70 111 / 0.12)',
        'elevated': '0 20px 48px -12px rgb(16 70 111 / 0.2), 0 8px 24px -8px rgb(16 70 111 / 0.16)',
        'focus': '0 0 0 3px rgb(32 166 162 / 0.4)',
      },
      transitionDuration: {
        'fast': '150ms',
        'DEFAULT': '250ms',
        'slow': '350ms',
      },
      transitionTimingFunction: {
        'ease-out': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'ease-in-out': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'slide-up': 'slideUp 0.6s ease-out forwards',
        'slide-down': 'slideDown 0.3s ease-out forwards',
        'scale-in': 'scaleIn 0.2s ease-out forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
}
export default config