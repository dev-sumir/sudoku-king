import { useEffect, useState } from 'react';
import ThoughtLine from './ThoughtLine';
import { getDifficultyPalette } from '../constants/difficultyColors';

const STAGE_POOLS = [
  {
    key: 'grid',
    label: 'Grid & Setup…',
    doneLabel: 'Grid & Setup',
    items: [
      'Building 9x9 grid',
      'Mapping 81 cells',
      'Placing starting numbers',
      'Formatting 3x3 boxes',
      'Generating puzzle matrix',
      'Initializing board array',
      'Allocating cell coordinates',
      'Seeding base digits',
      'Indexing subgrid sectors',
      'Populating initial grid',
    ],
  },
  {
    key: 'logic',
    label: 'Logic & Validation…',
    doneLabel: 'Logic & Validation',
    items: [
      'Checking row rules',
      'Scanning column conflicts',
      'Verifying single solution',
      'Filtering invalid numbers',
      'Testing logic paths',
      'Cross-referencing peer groups',
      'Eliminating candidate values',
      'Running backtracking solver',
      'Enforcing uniqueness constraints',
      'Auditing line-box intersections',
    ],
  },
  {
    key: 'pacing',
    label: 'Difficulty & Pacing…',
    doneLabel: 'Difficulty & Pacing',
    items: [
      'Calibrating difficulty level',
      'Balancing empty cells',
      'Locking clue positions',
      'Finalizing puzzle state',
      'Calculating clue density',
      'Pruning redundant digits',
      'Weighting solving techniques',
      'Masking target cells',
      'Locking board seed',
    ],
  },
];

const DIFFICULTY_LOAD_MS = {
  easy: 2400,
  medium: 3600,
  hard: 4800,
  expert: 6000,
  inhuman: 7200,
};

function pickRandomFour(pool) {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, 4);
}

function ArenaLoader({ difficulty = 'easy', theme = 'dark', onComplete }) {
  const [stageSteps] = useState(() =>
    STAGE_POOLS.map((stage) => ({
      ...stage,
      picked: pickRandomFour(stage.items),
    }))
  );

  // [stageIdx, visibleSubstepsInCurrentStage]
  const [progress, setProgress] = useState({ stageIdx: 0, subStep: 1 });
  const diffColor = getDifficultyPalette(theme, difficulty).label;

  useEffect(() => {
    const totalMs = DIFFICULTY_LOAD_MS[difficulty] ?? 2400;
    const perStageMs = totalMs / STAGE_POOLS.length;
    const perSubStepMs = perStageMs / 4;
    const timers = [];

    for (let s = 0; s < STAGE_POOLS.length; s++) {
      for (let sub = 1; sub <= 4; sub++) {
        if (s === 0 && sub === 1) continue;
        const delay = s * perStageMs + (sub - 1) * perSubStepMs;
        timers.push(
          window.setTimeout(() => {
            setProgress({ stageIdx: s, subStep: sub });
          }, delay)
        );
      }
    }

    timers.push(
      window.setTimeout(() => {
        setProgress({ stageIdx: STAGE_POOLS.length, subStep: 4 });
      }, totalMs)
    );

    timers.push(
      window.setTimeout(() => {
        onComplete?.();
      }, totalMs + 380)
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [difficulty, onComplete]);

  return (
    <div className="arena-loader" aria-live="polite">
      {stageSteps.map((stage, idx) => {
        if (idx > progress.stageIdx) return null;
        const isCurrent = idx === progress.stageIdx;
        const visibleSteps = isCurrent
          ? stage.picked.slice(0, progress.subStep)
          : stage.picked;

        return (
          <ThoughtLine
            key={stage.key}
            working={isCurrent}
            steps={visibleSteps}
            label={stage.label}
            doneLabel={stage.doneLabel}
            glyph="sparkle"
            color="var(--text-primary)"
            glyphColor={diffColor}
            fontSize={18}
            breathPeriod={1.6}
            breathDepth={0.45}
            settleDuration={350}
            settleBlur={2}
            collapsible
            collapseOnSettle
            showTimer
          />
        );
      })}
    </div>
  );
}

export default ArenaLoader;
