import { useState } from 'react';
import SpecularButton from './SpecularButton';
import SudokuGrid from './SudokuGrid';
import ReflectiveCard from './ReflectiveCard';
import PillNav from './PillNav';
import { DIFFICULTY_LEVELS, getDifficultyPalette } from '../constants/difficultyColors';

const DUMMY_PUZZLE = [
  [5, 3, 0, 0, 7, 0, 0, 0, 0],
  [6, 0, 0, 1, 9, 5, 0, 0, 0],
  [0, 9, 8, 0, 0, 0, 0, 6, 0],
  [8, 0, 0, 0, 6, 0, 0, 0, 3],
  [4, 0, 0, 8, 0, 3, 0, 0, 1],
  [7, 0, 0, 0, 2, 0, 0, 0, 6],
  [0, 6, 0, 0, 0, 0, 2, 8, 0],
  [0, 0, 0, 4, 1, 9, 0, 0, 5],
  [0, 0, 0, 0, 8, 0, 0, 7, 9],
];

const DUMMY_BOARD = [
  [5, 3, 4, 6, 7, 0, 9, 0, 0],
  [6, 7, 0, 1, 9, 5, 3, 0, 0],
  [1, 9, 8, 0, 4, 0, 5, 6, 0],
  [8, 5, 0, 0, 6, 1, 0, 0, 3],
  [4, 2, 0, 8, 5, 3, 0, 9, 1],
  [7, 0, 3, 9, 2, 0, 8, 0, 6],
  [0, 6, 1, 5, 0, 0, 2, 8, 0],
  [0, 8, 0, 4, 1, 9, 0, 3, 5],
  [3, 0, 5, 0, 8, 0, 1, 7, 9],
];

const DUMMY_NOTES = Array.from({ length: 9 }, (_, r) =>
  Array.from({ length: 9 }, (_, c) => {
    if (r === 0 && c === 7) return new Set([1, 2]);
    if (r === 0 && c === 8) return new Set([2, 8]);
    if (r === 1 && c === 7) return new Set([2, 4]);
    return new Set();
  })
);

function HomeScreen({ difficulty, onSelectDifficulty, onStartGame, isLoading, theme = 'dark' }) {
  const isDark = theme === 'dark';
  const [previewCell, setPreviewCell] = useState([4, 4]);
  const activeColors = getDifficultyPalette(theme, difficulty);

  return (
    <div className="home-screen">
      <ReflectiveCard
        theme={theme}
        width="var(--preview-size)"
        height="var(--preview-size)"
        radius={20}
        tint={isDark ? '#facc15' : '#fef3c7'}
        metalness={0.92}
        roughness={0.28}
        blurStrength={6}
        shine={1.15}
        glare={0.55}
        tiltStrength={10}
        className="preview-reflective-card"
      >
        <div className="preview-board-stage" aria-label="Partially solved Sudoku preview">
          <SudokuGrid
            board={DUMMY_BOARD}
            puzzle={DUMMY_PUZZLE}
            notes={DUMMY_NOTES}
            selectedCell={previewCell}
            onSelectCell={setPreviewCell}
          />
        </div>
      </ReflectiveCard>

      <PillNav
        items={DIFFICULTY_LEVELS.map((level) => {
          const levelColors = getDifficultyPalette(theme, level);
          return {
            label: level.toUpperCase(),
            highlightColor: levelColors.highlight,
            highlightTextColor: levelColors.onHighlight,
            ariaLabel: `Select ${level} difficulty`,
          };
        })}
        defaultActiveIndex={Math.max(0, DIFFICULTY_LEVELS.indexOf(difficulty))}
        onItemClick={(_, index) => onSelectDifficulty(DIFFICULTY_LEVELS[index])}
        theme={theme}
        layout="joined"
        size="md"
        surface="glass"
        itemStyle="plain"
        hoverEffect="glide"
        indicator="pill"
        highlightColor={activeColors.highlight}
        highlightTextColor={activeColors.onHighlight}
        bounce={0.35}
        stretch={0.5}
        ariaLabel="Difficulty"
        className="difficulty-pill-nav"
      />

      <SpecularButton
        size="lg"
        radius={14}
        tint={isDark ? '#151422' : '#f5f0e6'}
        tintOpacity={1}
        blur={0}
        textColor={isDark ? '#fef08a' : '#78350f'}
        lineColor={isDark ? '#facc15' : '#d97706'}
        baseColor={isDark ? '#713f12' : '#b45309'}
        intensity={1.15}
        idleIntensity={0.45}
        shineSize={14}
        shineFade={36}
        thickness={1.4}
        glow={1}
        followMouse
        autoAnimate={isLoading}
        proximity={260}
        disabled={isLoading}
        onClick={onStartGame}
        style={{ fontWeight: 800, letterSpacing: '0.08em' }}
      >
        {isLoading ? 'FORGING BOARD...' : 'ENTER ARENA'}
      </SpecularButton>
    </div>
  );
}

export default HomeScreen;
