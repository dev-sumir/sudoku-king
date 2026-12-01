from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sudoku import generate_sudoku, create_puzzle, DIFFICULTY_LEVELS


origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/new-game")
def new_game(difficulty: str = "easy"):
    if difficulty.lower() not in DIFFICULTY_LEVELS:
        raise HTTPException(status_code=400, detail="Invalid difficulty level")
    
    board = generate_sudoku()
    puzzle = create_puzzle(board, difficulty)
    
    return {
        "solution": board,
        "puzzle": puzzle,
        "difficulty": difficulty
    }