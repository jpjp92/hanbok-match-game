/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './*.tsx', './components/**/*.tsx', '!./*.test.tsx'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Noto Serif KR"', 'serif'],
        sans: ['"Noto Sans KR"', 'sans-serif'],
      },
      colors: {
        'k-red': '#D14D4D',
        'k-blue': '#4A6FA5',
        'k-yellow': '#E6B33D',
        'k-navy': '#1B2A41',
        'k-bg': '#F8F5F2',
        'k-text': '#2C2A29',
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(0, 0, 0, 0.1)',
        card: '0 10px 30px -5px rgba(0, 0, 0, 0.15)',
      },
    },
  },
};
