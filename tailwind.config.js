/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        paypal: {
          blue: '#003087',
          lightblue: '#009cde',
          yellow: '#ffc439',
          darkblue: '#001f5f',
          gray: '#6c7378',
          lightgray: '#f5f5f5',
        }
      },
      fontFamily: {
        paypal: ['PayPal Sans', 'Helvetica Neue', 'Arial', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
