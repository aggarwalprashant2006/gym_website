/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Archivo', 'Arial Narrow', 'Roboto Condensed', 'system-ui', 'sans-serif'],
        body: ['Hind', 'system-ui', 'sans-serif'],
        mono: ['IBM Plex Mono', 'ui-monospace', 'monospace'],
      },
      colors: {
        gym: {
          bg: '#0a0a0b',
          bg2: '#0f0f11',
          surface: '#141417',
          surface2: '#1d1e22',
          surface3: '#26272c',
          ink: '#f4f3f1',
          muted: '#a3a3a8',
          line: '#2b2c31',
        },
      },
    },
  },
  plugins: [],
};
