/** @type {import('tailwindcss').Config} */
// Warm parchment + deep forest teal + sage/amber editorial theme
const scale = (a) => Object.fromEntries([50,100,200,300,400,500,600,700,800,900].map((k,i)=>[k,a[i]]));
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        slate:  scale(['#f4f1ea','#faf8f2','#e2ddd0','#d0c9b8','#8a8579','#656b67','#49524e','#313a36','#1c2421','#121917']),
        blue:   scale(['#eaf2ec','#d8e8dc','#c2dac8','#8cbba8','#4f947f','#247364','#0f4c46','#0b3d38','#082f2b','#05221f']),
        indigo: scale(['#edf2ef','#d9e3dd','#b8ccc0','#8fae9d','#628974','#3f6a56','#1d4d3e','#163e32','#102f26','#0b211b']),
        purple: scale(['#fbf0d9','#f6e3ba','#e8cfa0','#ddb872','#c99842','#a87720','#84590c','#6e4908','#553806','#3d2804']),
        paper: '#f4f1ea',
        card: '#fcfbf7',
        tile: '#faf8f2',
        sage: '#eaf2ec',
        amberbg: '#fbf0d9',
        lavender: '#faf8f2',
        softblue: '#d8e8dc',
        pastelgreen: '#eaf2ec',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Plus Jakarta Sans"', '"DM Sans"', 'system-ui', 'sans-serif'],
      },
      animation: { 'fade-in': 'fadeIn 0.6s ease-out', 'slide-up': 'slideUp 0.6s ease-out' },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(20px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
}
