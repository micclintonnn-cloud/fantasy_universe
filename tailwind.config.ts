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
        // Avatar: The Way of Water — Bioluminescent Ocean & Metkayina Reef Palette
        lorvia: {
          navy: '#041827',        // Deep Pandoran Ocean (Primary Dark Surface)
          navyDeep: '#020C15',    // Abyssal Trench
          navyLight: '#082A42',   // Reef Lagoon Elevated Surface
          gold: '#38E2D8',        // Bioluminescent Reef Aqua (Primary Accent)
          goldLight: '#7FF6EE',   // Luminous Seafoam Highlight
          goldDark: '#17A2A8',    // Deep Reef Teal Border
          parchment: '#E4F6FA',   // Sea-Mist Pearl (Primary Light Ink on Ocean)
          parchmentSoft: '#F0FAFC',
          stormlight: '#38BDF8',  // Bioluminescent Sky Cyan (Secondary Highlight)
          teal: '#0D5E6B',        // Metkayina Lagoon Teal
          tealLight: '#14B8A6',
          charcoal: '#1A242B',    // Deep Ink (for light surfaces)
        },
        // Harmonised legacy `sorvia` tokens mapped to Way of Water palette
        sorvia: {
          abyssBlack: '#020C15',
          deepOcean: '#041827',
          midnightNavy: '#082A42',
          oceanBlue: '#0D5E6B',
          border: '#164E63',
          sky: {
            DEFAULT: '#38BDF8',
            light: '#7DD3FC',
            deep: '#041827',
            vibrant: '#0D5E6B',
            glow: 'rgba(56, 189, 248, 0.35)',
          },
          cyan: {
            DEFAULT: '#38E2D8',
            light: '#7FF6EE',
            dark: '#17A2A8',
            glow: 'rgba(56, 226, 216, 0.35)',
          },
          teal: {
            DEFAULT: '#0D5E6B',
            light: '#14B8A6',
            dark: '#083D47',
          },
          blue: {
            DEFAULT: '#38BDF8',
            light: '#7DD3FC',
            dark: '#0D5E6B',
          },
          pearl: '#E4F6FA',
          silver: '#BAE6FD',
          gold: '#E2C178',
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
        'abyss-gradient': 'linear-gradient(180deg, #041827 0%, #072A40 50%, #020C15 100%)',
        'ocean-radial': 'radial-gradient(ellipse 90% 70% at 50% 0%, rgba(56, 226, 216, 0.20) 0%, #041827 60%, #020C15 100%)',
        'gold-shimmer': 'linear-gradient(135deg, #2DD4BF 0%, #38BDF8 50%, #14B8A6 100%)',
      },
      boxShadow: {
        'gold-glow': '0 0 32px rgba(56, 226, 216, 0.32)',
        'storm-glow': '0 0 32px rgba(56, 189, 248, 0.28)',
        'abyss-depth': '0 24px 56px -14px rgba(2, 12, 21, 0.90)',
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
