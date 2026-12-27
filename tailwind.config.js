/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Cairo', 'system-ui', '-apple-system', 'sans-serif']
      },
      colors: {
        brand: {
          bg: '#F8F7F4',
          surface: '#FFFFFF',
          border: '#E8E5DF',
          backdrop: '#EAE6DF',
          text: '#1C1917',
          muted: '#57534E',
          accent: '#B45309',
          accentHover: '#92400E',
          gold: '#F59E0B',
          promoBg: '#FFFBEB',
          promoBorder: '#FDE68A',
          whatsapp: '#059669',
          whatsappHover: '#047857'
        }
      }
    }
  },
  plugins: []
};
