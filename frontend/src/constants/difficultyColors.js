export const DIFFICULTY_LEVELS = ['easy', 'medium', 'hard', 'expert', 'inhuman'];

export const DIFFICULTY_PALETTES = {
  dark: {
    easy: {
      label: '#34d399',
      highlight: '#10b981',
      onHighlight: '#042f2e',
    },
    medium: {
      label: '#38bdf8',
      highlight: '#0ea5e9',
      onHighlight: '#f0f9ff',
    },
    hard: {
      label: '#fbbf24',
      highlight: '#f59e0b',
      onHighlight: '#1c1002',
    },
    expert: {
      label: '#fb7185',
      highlight: '#e11d48',
      onHighlight: '#fff1f2',
    },
    inhuman: {
      label: '#c084fc',
      highlight: '#9333ea',
      onHighlight: '#faf5ff',
    },
  },
  light: {
    easy: {
      label: '#047857',
      highlight: '#059669',
      onHighlight: '#ffffff',
    },
    medium: {
      label: '#0369a1',
      highlight: '#0284c7',
      onHighlight: '#ffffff',
    },
    hard: {
      label: '#b45309',
      highlight: '#d97706',
      onHighlight: '#ffffff',
    },
    expert: {
      label: '#be123c',
      highlight: '#be123c',
      onHighlight: '#ffffff',
    },
    inhuman: {
      label: '#6d28d9',
      highlight: '#7c3aed',
      onHighlight: '#ffffff',
    },
  },
};

export function getDifficultyPalette(theme = 'dark', difficulty = 'easy') {
  const themeMap = DIFFICULTY_PALETTES[theme] || DIFFICULTY_PALETTES.dark;
  return themeMap[difficulty] || themeMap.easy;
}
