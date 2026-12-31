/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './*.tsx', './components/**/*.tsx', '!./*.test.tsx'],
  theme: {
    extend: {
      screens: {
        // 가로로 돌린 휴대폰
        short: { raw: '(orientation: landscape) and (max-height: 500px)' },
      },
      fontFamily: {
        serif: ['"Noto Serif KR"', 'serif'],
        sans: ['"Noto Sans KR"', 'sans-serif'],
      },
      colors: {
        'k-red': '#D14D4D',
        'k-red-dark': '#B63A3A', // 작은 글자용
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
      keyframes: {
        fadeIn: { from: { opacity: '0' } },
        fadeInUp: { from: { opacity: '0', transform: 'translateY(12px) scale(0.97)' } },
        pop: { '50%': { transform: 'scale(1.08)' } },
        shake: {
          '25%': { transform: 'translateX(-5px)' },
          '75%': { transform: 'translateX(5px)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.2s ease-out',
        fadeInUp: 'fadeInUp 0.25s ease-out',
        // 카드가 뒤집히는 0.3초가 지난 뒤 재생
        pop: 'pop 0.3s ease-out 0.3s',
        shake: 'shake 0.15s ease-in-out 0.3s 2',
      },
    },
  },
};
