/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}'],
  theme: {
    extend: {
      // `xs` para afinar el rango de móviles angostos (360–420px), donde el
      // salto de 0 a `sm` (640px) se queda corto.
      screens: {
        xs: '420px',
      },
      colors: {
        // Fondo y superficies — "street food nocturno"
        bg: '#0b0a09',
        surface: '#141210',
        'surface-2': '#1c1815',
        line: '#2a2420',
        // Marca
        primary: {
          DEFAULT: '#e0392c',
          soft: 'rgba(224, 57, 44, 0.12)',
        },
        accent: {
          DEFAULT: '#f2941f',
          soft: 'rgba(242, 148, 31, 0.12)',
        },
        // Texto
        ink: '#f5f1ea',
        muted: '#b9ada0',
        dim: '#8a7d6f',
      },
      fontFamily: {
        display: ['"Bebas Neue"', 'Impact', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      backgroundImage: {
        brand: 'linear-gradient(135deg, #e0392c, #f2941f)',
      },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,.4), 0 8px 24px rgba(0,0,0,.35)',
        glow: '0 0 0 1px rgba(242,148,31,.25), 0 8px 32px rgba(224,57,44,.25)',
      },
      maxWidth: {
        phone: '375px',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        pop: {
          '0%': { opacity: '0', transform: 'scale(.9)' },
          '60%': { transform: 'scale(1.03)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-up': 'fade-up .35s ease-out both',
        pop: 'pop .4s cubic-bezier(.2,.8,.2,1) both',
      },
    },
  },
  plugins: [],
};
