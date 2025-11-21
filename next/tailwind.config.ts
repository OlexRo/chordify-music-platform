import type { Config } from "tailwindcss"

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primaryAccent: 'var(--color-primary-accent)',
        neutralBlack: 'var(--color-neutral-black)',
        neutralWhite: 'var(--color-neutral-white)',
        textPrimary: 'var(--color-text-primary)',
        textSecondary: 'var(--color-text-secondary)',
        textInverted: 'var(--color-text-inverted)',
        textMuted: 'var(--color-text-muted)',
        surfacePrimary: 'var(--color-surface-primary)',
        surfaceDark: 'var(--color-surface-dark)',
        surfaceDimmed: 'var(--color-surface-dimmed)',
        buttonPrimary: 'var(--color-button-primary)',
        buttonAccent: 'var(--color-button-accent)',
        buttonAccentHover: 'var(--color-button-accent-hover)',
        buttonActive: 'var(--color-button-active)',
      },
      fontSize: {
        dynamicLite: 'calc((100vw - 480px) / (1280 - 480) * (11 - 10) + 11px)',
        dynamicBase: 'calc((100vw - 480px) / (1280 - 480) * (12 - 11) + 14px)',
        dynamicMediumTitle: 'calc((100vw - 480px) / (1280 - 480) * (18 - 15) + 15px)',
        dynamicTitle: 'calc((100vw - 480px) / (1280 - 480) * (33 - 25) + 25px)',
      },
    },
  },
  plugins: [],
} satisfies Config;