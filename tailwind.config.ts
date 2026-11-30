import type {Config} from 'tailwindcss'

export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#15803D',
        'primary-hover': '#16A34A',
        secondary: '#DC2626',
        'bg-light': '#F3F4F6',
        'card-bg': '#FFFFFF',
      }
    }
  },
  plugins: [],
} satisfies Config
