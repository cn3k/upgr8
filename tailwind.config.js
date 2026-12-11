export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        accent: 'var(--c-accent)',
        bg: 'var(--c-bg)',
        panel: 'var(--c-panel)',
      },
    },
  },
  plugins: [],
};
