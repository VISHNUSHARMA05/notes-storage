/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        royal: {
          obsidian: '#050814',
          midnight: '#080F26',
          navy: '#0D1738',
          sapphire: '#2563EB',
          electric: '#3B82F6',
          sky: '#60A5FA',
          gold: '#D4AF37',
          goldLight: '#F3D37A',
          goldDeep: '#9E7B1C',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'royal-gold': '0 0 28px rgba(212, 175, 55, 0.32), 0 12px 32px rgba(0, 0, 0, 0.55)',
        'royal-sapphire': '0 0 28px rgba(59, 130, 246, 0.32), 0 12px 32px rgba(0, 0, 0, 0.55)',
        'glass-card': '0 16px 40px -12px rgba(2, 6, 23, 0.78), inset 0 1px 0 0 rgba(255, 255, 255, 0.12)',
      },
    },
  },
  plugins: [],
};
