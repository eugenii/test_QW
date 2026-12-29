import { useState, useEffect } from 'react';
import StartScreen from './components/StartScreen';
import GameScreen from './components/GameScreen';
import ResultsScreen from './components/ResultsScreen';
import { getUnlockedLevels } from './game/database';

type Screen = 'start' | 'game' | 'results';

function App() {
  const [screen, setScreen] = useState<Screen>('start');
  const [currentLevel, setCurrentLevel] = useState<string>('0');
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    // Initialize database on app load
    getUnlockedLevels().then(() => setDbReady(true));
  }, []);

  const handleSelectLevel = (levelId: string) => {
    setCurrentLevel(levelId);
    setScreen('game');
  };

  const handleBack = () => {
    setScreen('start');
  };

  const handleComplete = () => {
    // Go to next level or back to start
    const levelOrder = ['0', '1', '2', '3', '4.1', '4.2', '4.3', '4.4'];
    const currentIndex = levelOrder.indexOf(currentLevel);
    if (currentIndex < levelOrder.length - 1) {
      setCurrentLevel(levelOrder[currentIndex + 1]);
    } else {
      setScreen('start');
    }
  };

  if (!dbReady) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4 animate-pulse">🎨</div>
          <p className="text-gray-400">Загрузка...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="font-sans">
      {screen === 'start' && (
        <StartScreen
          onSelectLevel={handleSelectLevel}
          onShowResults={() => setScreen('results')}
        />
      )}
      {screen === 'game' && (
        <GameScreen
          levelId={currentLevel}
          onBack={handleBack}
          onComplete={handleComplete}
        />
      )}
      {screen === 'results' && (
        <ResultsScreen onBack={handleBack} />
      )}
    </div>
  );
}

export default App;
