import { useState, useEffect, useCallback, useRef } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Undo02Icon } from '@hugeicons/core-free-icons';
import SudokuGrid from './SudokuGrid';
import NumberPad from './NumberPad';
import FuseButton from './FuseButton';
import { getDifficultyPalette } from '../constants/difficultyColors';

const HINT_COOLDOWNS = {
  easy: 10,
  medium: 20,
  hard: 30,
  expert: 60,
  inhuman: null,
};

const createEmptyNotes = () =>
  Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => new Set()));

const cloneBoard = (board) => board.map((row) => [...row]);
const cloneNotes = (notes) => notes.map((row) => row.map((set) => new Set(set)));

const clearPeerNotes = (prevNotes, r, c, num) => {
  const boxR = Math.floor(r / 3) * 3;
  const boxC = Math.floor(c / 3) * 3;
  return prevNotes.map((row, ri) =>
    row.map((cellSet, ci) => {
      const copySet = new Set(cellSet);
      if (ri === r && ci === c) {
        copySet.clear();
      } else if (
        ri === r ||
        ci === c ||
        (ri >= boxR && ri < boxR + 3 && ci >= boxC && ci < boxC + 3)
      ) {
        copySet.delete(num);
      }
      return copySet;
    })
  );
};

function HeartIcon({ filled }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`heart-svg ${filled ? 'heart-svg--filled' : 'heart-svg--lost'}`}
      aria-hidden="true"
    >
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </svg>
  );
}

function GameScreen({ difficulty, puzzle, solution, theme = 'dark', onBackToMenu, onNewGame }) {
  const [board, setBoard] = useState(() => cloneBoard(puzzle));
  const [notes, setNotes] = useState(createEmptyNotes);
  const [notesMode, setNotesMode] = useState(false);
  const [selectedCell, setSelectedCell] = useState(null);
  const [lives, setLives] = useState(3);
  const [wrongCells, setWrongCells] = useState(new Set());
  const [history, setHistory] = useState([]);
  const [fuseKey, setFuseKey] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [hintCooldown, setHintCooldown] = useState(0);

  const redoSnapshotRef = useRef(null);
  const isDark = theme === 'dark';

  const isGameOver = lives <= 0;
  const isSolved = board.every((row, r) =>
    row.every((val, c) => val === solution[r][c])
  );

  const hintDuration = HINT_COOLDOWNS[difficulty] ?? null;
  const diffPalette = getDifficultyPalette(theme, difficulty);

  const remainingCells = board.reduce(
    (acc, row, r) =>
      acc + row.filter((val, c) => val !== solution[r][c]).length,
    0
  );

  // Game timer & hint cooldown countdown
  useEffect(() => {
    if (isPaused || isGameOver || isSolved) return;
    const timer = setInterval(() => {
      setSeconds((s) => s + 1);
      setHintCooldown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isPaused, isGameOver, isSolved]);

  const formatTime = (totalSec) => {
    const mins = Math.floor(totalSec / 60).toString().padStart(2, '0');
    const secs = (totalSec % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const resetFuseWindow = useCallback(() => {
    if (redoSnapshotRef.current) {
      redoSnapshotRef.current = null;
      setFuseKey((k) => k + 1);
    }
  }, []);

  const handleNumberInput = useCallback(
    (num) => {
      if (!selectedCell || isPaused || isGameOver || isSolved) return;
      const [r, c] = selectedCell;

      if (puzzle[r][c] !== 0 || (board[r][c] === solution[r][c] && board[r][c] !== 0)) {
        return;
      }

      if (notesMode && num !== 0) {
        if (board[r][c] !== 0) return;
        resetFuseWindow();
        setHistory((prev) => [
          ...prev,
          { board: cloneBoard(board), notes: cloneNotes(notes), wrongCells: new Set(wrongCells) },
        ]);
        setNotes((prev) => {
          const next = cloneNotes(prev);
          if (next[r][c].has(num)) next[r][c].delete(num);
          else next[r][c].add(num);
          return next;
        });
        return;
      }

      if (num === 0 && board[r][c] === 0 && notes[r][c].size === 0) {
        return;
      }

      resetFuseWindow();
      setHistory((prev) => [
        ...prev,
        { board: cloneBoard(board), notes: cloneNotes(notes), wrongCells: new Set(wrongCells) },
      ]);

      const newBoard = cloneBoard(board);
      newBoard[r][c] = num;
      setBoard(newBoard);

      const cellKey = `${r}-${c}`;
      const updatedWrong = new Set(wrongCells);

      if (num === 0) {
        updatedWrong.delete(cellKey);
        setNotes((prev) => {
          const next = cloneNotes(prev);
          next[r][c].clear();
          return next;
        });
      } else if (num === solution[r][c]) {
        updatedWrong.delete(cellKey);
        setNotes((prev) => clearPeerNotes(prev, r, c, num));
      } else {
        updatedWrong.add(cellKey);
        setLives((prev) => Math.max(0, prev - 1));
      }

      setWrongCells(updatedWrong);
    },
    [selectedCell, isPaused, isGameOver, isSolved, puzzle, board, solution, notesMode, notes, wrongCells, resetFuseWindow]
  );

  const handleUndo = useCallback(() => {
    if (isPaused || isGameOver || isSolved || history.length === 0) return;
    const previous = history[history.length - 1];
    redoSnapshotRef.current = {
      beforeUndo: {
        board: cloneBoard(board),
        notes: cloneNotes(notes),
        wrongCells: new Set(wrongCells),
      },
      poppedEntry: previous,
    };
    setBoard(previous.board);
    setNotes(previous.notes);
    setWrongCells(previous.wrongCells);
    setHistory((prev) => prev.slice(0, -1));
  }, [isPaused, isGameOver, isSolved, history, board, notes, wrongCells]);

  const handleRestoreUndo = useCallback(() => {
    const saved = redoSnapshotRef.current;
    if (!saved || isPaused || isGameOver || isSolved) return;
    redoSnapshotRef.current = null;
    setBoard(saved.beforeUndo.board);
    setNotes(saved.beforeUndo.notes);
    setWrongCells(saved.beforeUndo.wrongCells);
    setHistory((prev) => [...prev, saved.poppedEntry]);
  }, [isPaused, isGameOver, isSolved]);

  const handleHint = () => {
    if (hintDuration === null || hintCooldown > 0 || isPaused || isGameOver || isSolved) return;

    let target = null;
    if (selectedCell) {
      const [sr, sc] = selectedCell;
      if (board[sr][sc] !== solution[sr][sc]) {
        target = [sr, sc];
      }
    }

    if (!target) {
      const candidates = [];
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (board[r][c] !== solution[r][c]) {
            candidates.push([r, c]);
          }
        }
      }
      if (candidates.length === 0) return;
      target = candidates[Math.floor(Math.random() * candidates.length)];
    }

    const [tr, tc] = target;
    const revealed = solution[tr][tc];

    resetFuseWindow();
    setHistory((prev) => [
      ...prev,
      { board: cloneBoard(board), notes: cloneNotes(notes), wrongCells: new Set(wrongCells) },
    ]);
    setBoard((prev) => {
      const next = cloneBoard(prev);
      next[tr][tc] = revealed;
      return next;
    });
    setWrongCells((prev) => {
      const next = new Set(prev);
      next.delete(`${tr}-${tc}`);
      return next;
    });
    setNotes((prev) => clearPeerNotes(prev, tr, tc, revealed));
    setSelectedCell([tr, tc]);
    setHintCooldown(hintDuration);
  };

  // Keyboard support: 1-9, Backspace/Delete, Ctrl+Z for undo, N for notes, and Arrow keys
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        resetFuseWindow();
        handleUndo();
        return;
      }

      if (e.key.toLowerCase() === 'n') {
        setNotesMode((prev) => !prev);
        return;
      }

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        setSelectedCell((prev) => {
          if (!prev) return [0, 0];
          const [r, c] = prev;
          if (e.key === 'ArrowUp') return [(r + 8) % 9, c];
          if (e.key === 'ArrowDown') return [(r + 1) % 9, c];
          if (e.key === 'ArrowLeft') return [r, (c + 8) % 9];
          if (e.key === 'ArrowRight') return [r, (c + 1) % 9];
          return prev;
        });
        return;
      }

      if (e.key >= '1' && e.key <= '9') {
        handleNumberInput(Number(e.key));
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        handleNumberInput(0);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNumberInput, handleUndo, resetFuseWindow]);

  const timeString = formatTime(seconds);

  return (
    <div className="game-arena">
      <div className="game-left-panel">
        <button className="game-back-btn" onClick={onBackToMenu}>
          ← Back
        </button>

        <div className="game-details-card">
          <div className="detail-row">
            <span className="detail-label">Difficulty</span>
            <span className="diff-badge" style={{ color: diffPalette.label }}>
              {difficulty.toUpperCase()}
            </span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Remaining</span>
            <span className="detail-value">{remainingCells} / 81</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Mistakes</span>
            <span className="detail-value">{3 - lives} / 3</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Hint</span>
            <span className="detail-value">
              {hintDuration === null
                ? 'Disabled'
                : hintCooldown > 0
                  ? `${hintCooldown}s`
                  : 'Ready'}
            </span>
          </div>
        </div>

        {isGameOver && (
          <div className="status-banner error">
            <span>Out of lives!</span>
            <button onClick={onNewGame}>Try Again</button>
          </div>
        )}

        {isSolved && (
          <div className="status-banner success">
            <span>Crown Claimed in {timeString}!</span>
            <button onClick={onNewGame}>Play Another</button>
          </div>
        )}
      </div>

      <div className="game-center-stage">
        <div className="board-top-bar">
          <div className="timer-badge" aria-label={`Elapsed time ${timeString}`}>
            {timeString.split('').map((ch, idx) =>
              ch === ':' ? (
                <span key={`sep-${idx}`} className="timer-sep">
                  :
                </span>
              ) : (
                <span key={`${idx}-${ch}`} className="timer-digit">
                  {ch}
                </span>
              )
            )}
          </div>

          <button
            className="pause-btn"
            onClick={() => setIsPaused((prev) => !prev)}
            disabled={isGameOver || isSolved}
            title={isPaused ? 'Resume Game' : 'Pause Game'}
          >
            {isPaused ? '▶ Resume' : '❚❚ Pause'}
          </button>
        </div>

        <div className="board-stage">
          {isPaused && !isGameOver && !isSolved && (
            <div className="pause-overlay">
              <p>GAME PAUSED</p>
              <button onClick={() => setIsPaused(false)}>Resume</button>
            </div>
          )}

          <SudokuGrid
            key={JSON.stringify(puzzle)}
            board={board}
            puzzle={puzzle}
            notes={notes}
            selectedCell={selectedCell}
            wrongCells={wrongCells}
            onSelectCell={setSelectedCell}
          />
        </div>

        <NumberPad
          board={board}
          solution={solution}
          onNumberInput={handleNumberInput}
          disabled={isPaused || isGameOver || isSolved}
        />

        <div className="game-bottom-actions">
          <button
            className={`action-pill-btn ${notesMode ? 'notes-active' : ''}`}
            onClick={() => setNotesMode((prev) => !prev)}
            disabled={isGameOver || isSolved}
            title="Toggle Pencil Notes (N)"
          >
            ✎ Notes: {notesMode ? 'ON' : 'OFF'}
          </button>

          <FuseButton
            key={fuseKey}
            label="Undo"
            undoLabel="Restore"
            doneLabel="Undone"
            icon={<HugeiconsIcon icon={Undo02Icon} size={15} strokeWidth={2} />}
            color={isDark ? '#f8fafc' : '#1e293b'}
            background={isDark ? '#202032' : '#f7f3ea'}
            fuseColor={isDark ? '#facc15' : '#d97706'}
            size="sm"
            radius={9}
            undoWindow={4000}
            fuse="outline"
            fuseThickness={1.8}
            commitOn="press"
            pauseOnHover
            settle="reset"
            showTime
            disabled={isPaused || isGameOver || isSolved || history.length === 0}
            onCommit={handleUndo}
            onUndo={handleRestoreUndo}
            onFuseEnd={() => {
              redoSnapshotRef.current = null;
            }}
            className="undo-fuse-btn"
          />

          {hintDuration !== null && (
            <button
              className="action-pill-btn hint-btn"
              onClick={handleHint}
              disabled={isPaused || isGameOver || isSolved || hintCooldown > 0}
              title={`Reveal a cell (${hintDuration}s cooldown)`}
            >
              {hintCooldown > 0 ? `✦ Hint (${hintCooldown}s)` : '✦ Hint'}
            </button>
          )}
        </div>
      </div>

      <div className="game-right-panel">
        <div className="lives-vertical" aria-label={`${lives} of 3 lives remaining`}>
          {[0, 1, 2].map((idx) => (
            <HeartIcon key={idx} filled={idx < lives} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default GameScreen;
