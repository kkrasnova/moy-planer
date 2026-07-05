/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['Geologica', 'system-ui', 'sans-serif'],
        body: ['Onest', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          ice: '#E8F2FF',
          sky: '#D4E8FF',
          peach: '#FFE8DC',
          orange: '#FF7A45',
          blue: '#5B9DFF',
          dark: '#2A3142',
          surface: '#FFFFFF',
        },
        lavender: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
        },
      },
      boxShadow: {
        soft: '0 4px 24px rgba(91, 157, 255, 0.08)',
        'soft-lg': '0 12px 40px rgba(91, 157, 255, 0.1)',
        brand: '0 8px 24px rgba(66, 133, 244, 0.22)',
        'brand-orange': '0 8px 24px rgba(255, 122, 69, 0.2)',
      },
      borderRadius: {
        squircle: '24px',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        float: 'float 4s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
    },
  },
  plugins: [],
}
