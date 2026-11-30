export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        gold:       '#D4AF37',
        terracotta: '#C83E37',
        indigo:     '#25334D',
        bg:         '#0A0C0B',
      },
      fontFamily: {
        sans:  ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      backdropBlur: {
        xs: '4px',
        sm: '8px',
        DEFAULT: '16px',
        lg: '24px',
        xl: '32px',
      },
      boxShadow: {
        gold: '0 0 0 1px rgba(212,175,55,0.25), 0 4px 20px rgba(212,175,55,0.12)',
        glass: '0 8px 32px rgba(0,0,0,0.45)',
      },
    },
  },
  plugins: [],
};
