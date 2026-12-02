import { useCallback, useRef, useState } from 'react';
import { Classic } from '@theme-toggles/react';
import '@theme-toggles/react/styles/classic.css';
import './App.css';
import HomeScreen from './components/HomeScreen';
import GameScreen from './components/GameScreen';
import MagnetLines from './components/MagnetLines';
import SudokuKingLogo from './components/SudokuKingLogo';
import ArenaLoader from './components/ArenaLoader';

function App() {
  const [difficulty, setDifficulty] = useState('easy');
  const [gameStarted, setGameStarted] = useState(false);
  const [gameData, setGameData] = useState(null);
  const [gameId, setGameId] = useState(0);
  const [loaderKey, setLoaderKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [theme, setTheme] = useState('dark'); // 'dark' | 'light'

  const pendingDataRef = useRef(null);
  const loaderDoneRef = useRef(false);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const finalizeStartGame = useCallback(() => {
    if (!pendingDataRef.current || !loaderDoneRef.current) return;
    const data = pendingDataRef.current;
    pendingDataRef.current = null;
    loaderDoneRef.current = false;
    setGameData(data);
    setGameId((id) => id + 1);
    setGameStarted(true);
    setIsLoading(false);
  }, []);

  const handleLoaderComplete = useCallback(() => {
    loaderDoneRef.current = true;
    finalizeStartGame();
  }, [finalizeStartGame]);

  const handleStartGame = async (selectedLevel = difficulty) => {
    pendingDataRef.current = null;
    loaderDoneRef.current = false;
    setLoaderKey((k) => k + 1);
    setIsLoading(true);
    try {
      const res = await fetch(`https://sudoku-king.onrender.com/api/new-game?difficulty=${selectedLevel}`);
      if (!res.ok) throw new Error('Failed to fetch puzzle');
      const data = await res.json();
      pendingDataRef.current = data;
      finalizeStartGame();
    } catch {
      pendingDataRef.current = null;
      loaderDoneRef.current = false;
      setIsLoading(false);
    }
  };

  const handleBackToMenu = () => {
    setGameStarted(false);
    setGameData(null);
  };

  return (
    <div className={`app-wrapper theme-${theme}`}>
      {!isLoading && (
        <div className="top-bar">
          <div
            className={`brand-logo ${gameStarted ? 'brand-logo--clickable' : ''}`}
            onClick={gameStarted ? handleBackToMenu : undefined}
            role={gameStarted ? 'button' : undefined}
            tabIndex={gameStarted ? 0 : undefined}
            onKeyDown={
              gameStarted
                ? (e) => {
                  if (e.key === 'Enter' || e.key === ' ') handleBackToMenu();
                }
                : undefined
            }
            title={gameStarted ? 'Back to Home' : undefined}
          >
            <SudokuKingLogo theme={theme} />
            <div className="title-group">
              <h1 className="game-title">SUDOKU KING</h1>
              <p className="game-subtitle">Master the 9×9 Royal Grid</p>
            </div>
          </div>

          <Classic
            toggled={theme === 'dark'}
            onClick={toggleTheme}
            duration={450}
            className="royal-theme-toggle"
            title={theme === 'dark' ? 'Switch to Ivory Theme' : 'Switch to Obsidian Theme'}
            aria-label="Toggle theme"
          />
        </div>
      )}

      <div className="bg-magnet-layer">
        <MagnetLines
          lineColor={theme === 'dark' ? '#2e293d' : '#cbd5e1'}
          accentColor={theme === 'dark' ? '#eab308' : '#b45309'}
          spacing={38}
          lineWidth={2}
          lineHeight={16}
          mode="orbit"
          shape="line"
          radius={220}
          fade={0.75}
          edgeFade={0.25}
          idle={true}
        />
      </div>

      <div className="foreground-content">
        {isLoading ? (
          <ArenaLoader
            key={loaderKey}
            difficulty={difficulty}
            theme={theme}
            onComplete={handleLoaderComplete}
          />
        ) : !gameStarted || !gameData ? (
          <HomeScreen
            difficulty={difficulty}
            onSelectDifficulty={setDifficulty}
            onStartGame={() => handleStartGame(difficulty)}
            isLoading={isLoading}
            theme={theme}
          />
        ) : (
          <GameScreen
            key={gameId}
            difficulty={difficulty}
            puzzle={gameData.puzzle}
            solution={gameData.solution}
            theme={theme}
            onBackToMenu={handleBackToMenu}
            onNewGame={() => handleStartGame(difficulty)}
          />
        )}
      </div>
    </div>
  );
}

export default App;
