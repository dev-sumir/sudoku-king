import { useState } from 'react';

function SudokuGrid({ board, puzzle, notes, selectedCell, wrongCells = new Set(), onSelectCell }) {
  const [hoveredNum, setHoveredNum] = useState(null);

  const selectedValue =
    selectedCell && board[selectedCell[0]][selectedCell[1]] !== 0
      ? board[selectedCell[0]][selectedCell[1]]
      : null;

  const activeHighlightNum = hoveredNum || selectedValue;

  return (
    <div className="sudoku-grid" onMouseLeave={() => setHoveredNum(null)}>
      {board.map((row, rIdx) =>
        row.map((cellValue, cIdx) => {
          const isSelected = selectedCell?.[0] === rIdx && selectedCell?.[1] === cIdx;
          const isLocked = puzzle[rIdx][cIdx] !== 0;
          const isWrong = wrongCells.has(`${rIdx}-${cIdx}`);
          const isSameNumber =
            !isSelected && cellValue !== 0 && cellValue === activeHighlightNum;

          const isPeer =
            selectedCell &&
            !isSelected &&
            (selectedCell[0] === rIdx ||
              selectedCell[1] === cIdx ||
              (Math.floor(selectedCell[0] / 3) === Math.floor(rIdx / 3) &&
                Math.floor(selectedCell[1] / 3) === Math.floor(cIdx / 3)));

          const trailDelay = `${(rIdx + cIdx) * 0.035}s`;
          const cellNotes = notes?.[rIdx]?.[cIdx];

          return (
            <div
              key={`${rIdx}-${cIdx}`}
              onClick={() => onSelectCell([rIdx, cIdx])}
              onMouseEnter={() => setHoveredNum(cellValue !== 0 ? cellValue : null)}
              className={`cell 
                ${isSelected ? 'selected' : ''} 
                ${isPeer ? 'peer' : ''}
                ${isSameNumber ? 'same-number' : ''}
                ${isLocked ? 'locked' : ''}
                ${isWrong ? 'wrong' : ''}
                ${(cIdx + 1) % 3 === 0 && cIdx !== 8 ? 'border-right' : ''}
                ${(rIdx + 1) % 3 === 0 && rIdx !== 8 ? 'border-bottom' : ''}
              `}
            >
              {cellValue !== 0 ? (
                <span
                  className={isLocked ? 'clue-trail' : 'user-digit'}
                  style={isLocked ? { animationDelay: trailDelay } : undefined}
                >
                  {cellValue}
                </span>
              ) : cellNotes && cellNotes.size > 0 ? (
                <div className="notes-grid">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                    <span
                      key={n}
                      className={`note-num ${cellNotes.has(n) && n === activeHighlightNum ? 'note-highlight' : ''}`}
                    >
                      {cellNotes.has(n) ? n : ''}
                    </span>
                  ))}
                </div>
              ) : (
                ''
              )}
            </div>
          );
        })
      )}
    </div>
  );
}

export default SudokuGrid;