from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sudoku import generate_sudoku, create_puzzle, DIFFICULTY_LEVELS

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/api/new-game")
def new_game(difficulty: str = "easy"):
    if difficulty.lower() not in DIFFICULTY_LEVELS:
        raise HTTPException(status_code=400, detail="Invalid difficulty level")

    board = generate_sudoku()
    puzzle = create_puzzle(board, difficulty)

    return {
        "solution": board,
        "puzzle": puzzle,
        "difficulty": difficulty,
    }
