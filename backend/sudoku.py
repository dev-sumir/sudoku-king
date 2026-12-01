import random
import copy

def is_valid(board, row, col, num):
    for x in range(9):
        if board[row][x] == num or board[x][col] == num:
            return False
    box_row, box_col = (row // 3) * 3, (col // 3) * 3

    for i in range(3):
        for j in range(3):
            if board[i + box_row][j + box_col] == num:
                return False
        
    return True

def fill_board(board):
    for row in range(9):
        for col in range(9):
            if board[row][col] == 0:
                random_nums = list(range(1, 10))
                random.shuffle(random_nums)
                for num in random_nums:
                    if is_valid(board, row, col, num):
                        board[row][col] = num
                        if fill_board(board):
                            return True
                        board[row][col] = 0
                return False
    return True

def generate_sudoku():
    board = [[0 for _ in range(9)] for _ in range(9)]
    fill_board(board)
    return board

def count_solutions(board, limit=2):
    for row in range(9):
        for col in range(9):
            if board[row][col] == 0:
                total = 0
                for num in range(1, 10):
                    if is_valid(board, row, col, num):
                        board[row][col] = num
                        total += count_solutions(board, limit)
                        board[row][col] = 0
                        if total >= limit:
                            return total
                return total
    return 1

DIFFICULTY_LEVELS = {
    "easy": {
        "clues": [4, 5, 6, 7, 8],
        "weights": [2, 6, 8, 6, 2],
        "min_region": 4,
        "max_clues": 54,
    },
    "medium": {
        "clues": [2, 3, 4, 5, 6, 7, 8],
        "weights": [1, 4, 8, 7, 4, 2, 1],
        "min_region": 3,
        "max_clues": 40,
    },
    "hard": {
        "clues": [1, 2, 3, 4, 5, 6, 7],
        "weights": [1, 4, 8, 6, 3, 1, 1],
        "min_region": 2,
        "max_clues": 32,
    },
    "expert": {
        "clues": [1, 2, 3, 4, 5, 6],
        "weights": [2, 6, 8, 4, 1, 1],
        "min_region": 2,
        "max_clues": 25,
    },
    "inhuman": {
        "clues": [0, 1, 2, 3, 4, 5],
        "weights": [1, 2, 4, 4, 2, 0],
        "min_region": 1,
        "max_clues": 17,
    },
}

def create_puzzle(board, difficulty="easy"):
    config = DIFFICULTY_LEVELS.get(difficulty.lower(), DIFFICULTY_LEVELS["easy"])
    puzzle = copy.deepcopy(board)

    target_digit_counts = {
        digit: random.choices(config["clues"], weights=config["weights"])[0]
        for digit in range(1, 10)
    }

    # 1. Enforce at most ONE digit with 0 clues (prevents trivial digit-swap ambiguity)
    zero_digits = [d for d, count in target_digit_counts.items() if count == 0]
    if len(zero_digits) > 1:
        random.shuffle(zero_digits)
        for d in zero_digits[1:]:
            target_digit_counts[d] = 1

    # 2. Trim total target clues down if they exceed max_clues
    while sum(target_digit_counts.values()) > config["max_clues"]:
        candidates = [d for d, count in target_digit_counts.items() if count > 1]
        if not candidates:
            break
        target_digit_counts[random.choice(candidates)] -= 1

    digit_counts = {d: 9 for d in range(1, 10)}
    row_counts = [9] * 9
    col_counts = [9] * 9
    box_counts = [9] * 9
    min_reg = config["min_region"]

    # Shuffle fresh on every puzzle generation
    cells = [(r, c) for r in range(9) for c in range(9)]
    random.shuffle(cells)

    for r, c in cells:
        digit = puzzle[r][c]
        box_idx = (r // 3) * 3 + (c // 3)

        if (
            digit_counts[digit] > target_digit_counts[digit]
            and row_counts[r] > min_reg
            and col_counts[c] > min_reg
            and box_counts[box_idx] > min_reg
        ):
            puzzle[r][c] = 0

            # Only keep the hole if the puzzle still has a single unique solution
            if count_solutions(copy.deepcopy(puzzle)) == 1:
                digit_counts[digit] -= 1
                row_counts[r] -= 1
                col_counts[c] -= 1
                box_counts[box_idx] -= 1
            else:
                puzzle[r][c] = digit

    return puzzle

if __name__ == "__main__":
    sudoku_board = generate_sudoku()
    for row in sudoku_board:
        print(row)
    print("\nEasy Puzzle:")
    puzzle_board = create_puzzle(sudoku_board, difficulty="easy")
    for row in puzzle_board:
        print(row)
    print("\nMedium Puzzle:")
    puzzle_board = create_puzzle(sudoku_board, difficulty="medium")
    for row in puzzle_board:
        print(row)