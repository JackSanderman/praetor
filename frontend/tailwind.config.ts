import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: 'var(--ink)',
        vellum: 'var(--vellum)',
        plane: 'var(--plane)',
        raised: 'var(--raised)',
        lapis: 'var(--lapis)',
        platinum: 'var(--platinum)',
        crimson: 'var(--crimson)',
        parchment: 'var(--parchment)',
        muted: 'var(--muted)',
        hairline: 'var(--hairline)',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        body: ['var(--font-body)', 'Georgia', 'serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
