import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Official Lorvia Brand Palette (Image_005 A010 & Image_007)
        lorvia: {
          navy: '#0B2339',        // Ocean Navy (Primary Dark Surface)
          navyDeep: '#071828',    // Deepest Abyssal Navy
          navyLight: '#12314D',   // Elevated Navy Card Surface
          gold: '#C6A15B',        // Explorer Gold (Primary Accent)
          goldLight: '#DEC083',   // Warm Highlight Gold
          goldDark: '#9E7C3C',    // Burnished Brass Border
          parchment: '#EDE2C8',   // Ancient Parchment (Light Editorial Surface)
          parchmentSoft: '#F5EFE0',
          stormlight: '#79B8D1',  // Stormlight Blue (Secondary Highlight)
          teal: '#175B61',        // Deep Teal (Maritime Accent)
          tealLight: '#217A82',
          charcoal: '#293238',    // Iron Charcoal (Dark Ink on Parchment)
        },
        // Harmonised legacy `sorvia` tokens mapped to Lorvia palette for existing subpages
        sorvia: {
          abyssBlack: '#0B2339',
          deepOcean: '#0F2E49',
          midnightNavy: '#133A5A',
          oceanBlue: '#175B61',
          border: '#1F496B',
          sky: {
            DEFAULT: '#79B8D1',
            light: '#A5D3E6',
            deep: '#0F2E49',
            vibrant: '#175B61',
            glow: 'rgba(121, 184, 209, 0.30)',
          },
          cyan: {
            DEFAULT: '#C6A15B',
            light: '#DEC083',
            dark: '#9E7C3C',
            glow: 'rgba(198, 161, 91, 0.30)',
          },
          teal: {
            DEFAULT: '#175B61',
            light: '#217A82',
            dark: '#0E3F44',
          },
          blue: {
            DEFAULT: '#79B8D1',
            light: '#A5D3E6',
            dark: '#175B61',
          },
          pearl: '#EDE2C8',
          silver: '#CBDCE6',
          gold: '#C6A15B',
        },
      },
      fontFamily: {
        sans: ['var(--font-montserrat)', 'system-ui', 'sans-serif'],
        cinzel: ['var(--font-cinzel)', 'Georgia', 'serif'],
        serif: ['var(--font-cormorant)', 'Georgia', 'serif'],
        editorial: ['var(--font-cormorant)', 'Georgia', 'serif'],
        mono: ['var(--font-ibm-plex-mono)', 'ui-monospace', 'monospace'],
      },
      backgroundImage: {
        'abyss-gradient': 'linear-gradient(180deg, #0B2339 0%, #0F2E49 50%, #071828 100%)',
        'ocean-radial': 'radial-gradient(ellipse 90% 70% at 50% 0%, rgba(121, 184, 209, 0.16) 0%, #0B2339 60%, #071828 100%)',
        'gold-shimmer': 'linear-gradient(135deg, #C6A15B 0%, #DEC083 50%, #9E7C3C 100%)',
      },
      boxShadow: {
        'gold-glow': '0 0 28px rgba(198, 161, 91, 0.28)',
        'storm-glow': '0 0 28px rgba(121, 184, 209, 0.22)',
        'abyss-depth': '0 24px 56px -14px rgba(5, 16, 28, 0.85)',
      },
      letterSpacing: {
        widest: '0.22em',
        epic: '0.32em',
      },
    },
  },
  plugins: [],
};

export default config;
