// ai-ui-kb Tailwind CSS v3 Preset
// Usage in tailwind.config.js:
//   import aiUiKbPreset from './adapters/tailwind/tailwind.preset.js';
//   export default {
//     presets: [aiUiKbPreset],
//     content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
//   };
//
// Make sure to import `tokens/tokens.css` once in your app entry CSS.

export default {
  theme: {
    extend: {
      colors: {
        kb: {
          canvasLight: 'var(--kb-surface-canvas-light)',
          canvasWarm: 'var(--kb-surface-canvas-warm)',
          canvasCeramic: 'var(--kb-surface-canvas-ceramic)',
          canvasDark: 'var(--kb-surface-canvas-dark)',
          obsidian: 'var(--kb-surface-obsidian)',
          ink: 'var(--kb-ink-primary)',
          inkSecondary: 'var(--kb-ink-secondary)',
          inkMuted: 'var(--kb-ink-muted)',
          brutal: 'var(--kb-ink-brutal)',
          indigo: 'var(--kb-accent-indigo)',
          auroraCyan: 'var(--kb-accent-aurora-cyan)',
          auroraViolet: 'var(--kb-accent-aurora-violet)',
          gold: 'var(--kb-accent-gold)',
          goldLight: 'var(--kb-accent-gold-light)',
          goldDeep: 'var(--kb-accent-gold-deep)',
          vermilion: 'var(--kb-accent-vermilion)',
          acidLime: 'var(--kb-accent-acid-lime)',
          hotCoral: 'var(--kb-accent-hot-coral)',
          terracotta: 'var(--kb-accent-terracotta)',
        },
      },
      borderRadius: {
        'kb-xs': 'var(--kb-radius-xs)',
        'kb-sm': 'var(--kb-radius-sm)',
        'kb-md': 'var(--kb-radius-md)',
        'kb-lg': 'var(--kb-radius-lg)',
        'kb-xl': 'var(--kb-radius-xl)',
      },
      boxShadow: {
        'kb-sm': 'var(--kb-shadow-sm)',
        'kb-md': 'var(--kb-shadow-md)',
        'kb-lg': 'var(--kb-shadow-lg)',
        'kb-glass': 'var(--kb-shadow-glass)',
        'kb-ceramic': 'var(--kb-shadow-ceramic-outset)',
        'kb-ceramic-in': 'var(--kb-shadow-ceramic-inset)',
        'kb-obsidian': 'var(--kb-shadow-obsidian-gold)',
        'kb-brutal-sm': 'var(--kb-shadow-brutal-sm)',
        'kb-brutal-md': 'var(--kb-shadow-brutal-md)',
      },
      fontFamily: {
        'kb-sans': 'var(--kb-font-sans)',
        'kb-serif': 'var(--kb-font-serif)',
        'kb-mono': 'var(--kb-font-mono)',
      },
      transitionTimingFunction: {
        'kb-expo': 'var(--kb-ease-out-expo)',
        'kb-spring': 'var(--kb-ease-spring-snappy)',
        'kb-bouncy': 'var(--kb-ease-spring-bouncy)',
      },
      transitionDuration: {
        'kb-instant': 'var(--kb-duration-instant)',
        'kb-fast': 'var(--kb-duration-fast)',
        'kb-base': 'var(--kb-duration-base)',
        'kb-slow': 'var(--kb-duration-slow)',
      },
    },
  },
};
