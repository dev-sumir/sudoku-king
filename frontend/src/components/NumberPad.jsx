function NumberPad({ board, solution, onNumberInput, disabled }) {
  // Count how many instances of each digit (1-9) are still missing or wrong
  const getRemainingCount = (digit) => {
    let correctlyPlaced = 0;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c] === digit && solution[r][c] === digit) {
          correctlyPlaced++;
        }
      }
    }
    return 9 - correctlyPlaced;
  };

  return (
    <div className="number-pad">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
        const remaining = getRemainingCount(num);
        return (
          <button
            key={num}
            className="num-btn"
            disabled={disabled || remaining === 0}
            onClick={() => onNumberInput(num)}
          >
            <span className="num-digit">{num}</span>
            <span className="num-remaining">{remaining}</span>
          </button>
        );
      })}
    </div>
  );
}

export default NumberPad;
