import { colors } from './src/styles/tokens/color'
import { fontFamily } from './src/styles/tokens/typography'
import { boxShadow } from './src/styles/tokens/shadow'
import { keyframes, animation } from './src/styles/tokens/animation'

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily,
      colors,
      boxShadow,
      animation,
      keyframes,
    },
  },
  plugins: [],
}
