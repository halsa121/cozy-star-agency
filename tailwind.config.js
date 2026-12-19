/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './js/**/*.js'],
  theme: {
    extend: {
      fontFamily: { sans: ['Quicksand', 'system-ui', 'sans-serif'] },
      colors: { ink: '#5C4B51', cream: '#FFFDF9', peach: '#FFC9C0', mint: '#BDEBD5', butter: '#FCEBA6', lav: '#D9CCF6' },
    },
  },
  plugins: [],
};
