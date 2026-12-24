/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace']
      },
      colors: {
        room: {
          bg: 'var(--room-bg)',
          panel: 'var(--room-panel)',
          surface: 'var(--room-surface)',
          option: 'var(--room-option)',
          border: 'var(--room-border)',
          text: 'var(--room-text)',
          muted: 'var(--room-muted)',
          accent: 'var(--room-accent)',
          accentStrong: 'var(--room-accent-strong)',
          secondary: 'var(--room-secondary)',
          success: 'var(--room-success)',
          danger: 'var(--room-danger)'
        }
      },
      keyframes: {
        popIn: {
          '0%': { opacity: '0', transform: 'scale(0.95) translateY(8px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' }
        },
        floatUp: {
          '0%': { opacity: '0', transform: 'translate(-50%, 6px) scale(0.9)' },
          '18%': { opacity: '1', transform: 'translate(-50%, -6px) scale(1.06)' },
          '82%': { opacity: '1', transform: 'translate(-50%, -32px) scale(1)' },
          '100%': { opacity: '0', transform: 'translate(-50%, -48px) scale(0.95)' }
        },
        bannerSlide: {
          '0%': { opacity: '0', transform: 'translate(-50%, -18px)' },
          '14%': { opacity: '1', transform: 'translate(-50%, 0)' },
          '84%': { opacity: '1', transform: 'translate(-50%, 0)' },
          '100%': { opacity: '0', transform: 'translate(-50%, -10px)' }
        },
        softPulse: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.45' }
        }
      },
      animation: {
        popIn: 'popIn 220ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
        floatUp: 'floatUp 1500ms ease-out forwards',
        bannerSlide: 'bannerSlide 3600ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
        softPulse: 'softPulse 1.8s ease-in-out infinite'
      }
    }
  },
  plugins: []
};
