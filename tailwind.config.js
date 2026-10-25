/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f0f7f1',
          100: '#dcebe0',
          200: '#bbd7c4',
          300: '#8fba9f',
          400: '#5e9874',
          500: '#3e7c57',
          600: '#2d6345',
          700: '#244f39',
          800: '#1d4030',
          900: '#153026',
          950: '#0a1c16',
        },
        gold: {
          50: '#fbf6e9',
          100: '#f7ecc8',
          200: '#eed78d',
          300: '#e6bd52',
          400: '#dca72f',
          500: '#c98e22',
          600: '#ac6f1c',
          700: '#8a521a',
          800: '#71421b',
          900: '#5f3819',
          950: '#361d0c',
        },
        beige: {
          50: '#fdfbf7',
          100: '#f8f1e5',
          200: '#f0e3ca',
          300: '#e6d0a8',
          400: '#dbb87f',
          500: '#d2a45c',
        },
        charcoal: {
          50: '#f6f6f7',
          100: '#e3e3e6',
          200: '#c6c6cd',
          300: '#9fa0ac',
          400: '#767786',
          500: '#5b5d6c',
          600: '#494b58',
          700: '#3d3f49',
          800: '#272830',
          900: '#1b1c22',
          950: '#0f1014',
        },
      },
      fontFamily: {
        display: ['Oswald', '"Arial Narrow"', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        wide2: '0.18em',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(28px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'zoom-slow': {
          '0%': { transform: 'scale(1)' },
          '100%': { transform: 'scale(1.12)' },
        },
        'float': {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'marquee': {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.9s cubic-bezier(0.22,1,0.36,1) both',
        'fade-in': 'fade-in 1s ease both',
        'zoom-slow': 'zoom-slow 18s ease-out forwards',
        'float': 'float 6s ease-in-out infinite',
        'shimmer': 'shimmer 3s linear infinite',
        'marquee': 'marquee 40s linear infinite',
      },
      backgroundImage: {
        'forest-gradient': 'linear-gradient(135deg, #153026 0%, #2d6345 100%)',
        'gold-gradient': 'linear-gradient(135deg, #c98e22 0%, #e6bd52 100%)',
      },
    },
  },
  plugins: [],
};
