import { useState, useEffect, useCallback, useRef } from 'react';
import { LEVELS, getColors, CellState } from '../game/types';
import { generateBoard, clickCell, isBoardMonochromatic } from '../game/gameLogic';
import { saveResult } from '../game/database';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

interface GameScreenProps {
  levelId: string;
  onBack: () => void;
  onComplete: () => void;
}

export default function GameScreen({ levelId, onBack, onComplete }: GameScreenProps) {
  const level = LEVELS.find(l => l.id === levelId)!;
  const colors = getColors(level.numColors);

  const [board, setBoard] = useState<CellState[][]>(() => generateBoard(level));
  const [moves, setMoves] = useState(0);
  const [startTime] = useState(Date.now());
  const [elapsed, setElapsed] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [lastClicked, setLastClicked] = useState<{ row: number; col: number } | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 100);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [startTime]);

  const handleCellClick = useCallback((row: number, col: number) => {
    if (completed) return;

    const newBoard = clickCell(board, row, col, level.numColors);
    setBoard(newBoard);
    setMoves(m => m + 1);
    setLastClicked({ row, col });

    if (isBoardMonochromatic(newBoard)) {
      setCompleted(true);
      if (timerRef.current) clearInterval(timerRef.current);

      const timeSeconds = Math.floor((Date.now() - startTime) / 1000);
      saveResult({
        levelId,
        moves: moves + 1,
        timeSeconds,
        completedAt: new Date().toISOString(),
      });

      // Fire confetti!
      const duration = 2000;
      const end = Date.now() + duration;
      const interval = setInterval(() => {
        if (Date.now() > end) {
          clearInterval(interval);
          return;
        }
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: colors,
        });
        confetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: colors,
        });
      }, 50);
    }
  }, [board, completed, level, moves, startTime, levelId]);

  const handleRestart = () => {
    setBoard(generateBoard(level));
    setMoves(0);
    setCompleted(false);
    setElapsed(0);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const cellSize = level.rows <= 2 ? 'w-16 h-16 sm:w-20 sm:h-20' :
                   level.rows <= 3 ? 'w-14 h-14 sm:w-16 sm:h-16' :
                   'w-12 h-12 sm:w-14 sm:h-14';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex flex-col items-center justify-center p-4">
      {/* Header */}
      <div className="w-full max-w-lg mb-6">
        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors"
          >
            ← Назад
          </button>
          <h2 className="text-xl font-bold text-white">{level.name}</h2>
          <button
            onClick={handleRestart}
            className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors"
          >
            🔄 Заново
          </button>
        </div>

        {/* Stats */}
        <div className="flex justify-center gap-8 mt-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-cyan-400">{moves}</div>
            <div className="text-gray-400 text-sm">Ходов</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-400">{formatTime(elapsed)}</div>
            <div className="text-gray-400 text-sm">Время</div>
          </div>
        </div>
      </div>

      {/* Game Board */}
      <div className="relative">
        <div
          className="grid gap-2 p-4 bg-gray-800/50 rounded-2xl backdrop-blur-sm border border-gray-700"
          style={{
            gridTemplateColumns: `repeat(${level.cols}, 1fr)`,
            gridTemplateRows: `repeat(${level.rows}, 1fr)`,
          }}
        >
          {board.map((row, r) =>
            row.map((cell, c) => (
              <motion.button
                key={`${r}-${c}`}
                onClick={() => handleCellClick(r, c)}
                className={`${cellSize} rounded-lg transition-all duration-150 border-2 border-white/10 hover:border-white/40 hover:scale-105 active:scale-95 shadow-lg`}
                style={{
                  backgroundColor: colors[cell.colorIndex],
                }}
                animate={
                  lastClicked && (
                    (Math.abs(lastClicked.row - r) + Math.abs(lastClicked.col - c)) === 1
                  )
                    ? { scale: [1, 1.15, 1] }
                    : {}
                }
                transition={{ duration: 0.2 }}
                disabled={completed}
              />
            ))
          )}
        </div>

        {/* Completion Overlay */}
        <AnimatePresence>
          {completed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900/90 rounded-2xl backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.2 }}
                className="text-center"
              >
                <div className="text-6xl mb-4">🎉</div>
                <h3 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400 mb-2">
                  Победа!
                </h3>
                <p className="text-gray-300 mb-1">Ходов: <span className="text-cyan-400 font-bold">{moves}</span></p>
                <p className="text-gray-300 mb-6">Время: <span className="text-purple-400 font-bold">{formatTime(elapsed)}</span></p>
                <div className="flex gap-3">
                  <button
                    onClick={handleRestart}
                    className="px-5 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
                  >
                    🔄 Ещё раз
                  </button>
                  <button
                    onClick={onComplete}
                    className="px-5 py-2 bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-bold rounded-lg hover:from-purple-500 hover:to-cyan-500 transition-all"
                  >
                    → Далее
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Color Legend */}
      <div className="mt-6 flex gap-3">
        {colors.map((color, i) => (
          <div key={i} className="flex items-center gap-1">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: color }} />
            <span className="text-gray-400 text-xs">Цвет {i + 1}</span>
          </div>
        ))}
      </div>

      {/* Hint */}
      <p className="mt-4 text-gray-500 text-sm text-center max-w-xs">
        Клик по клетке меняет цвет соседних (↑↓←→) на следующий
      </p>
    </div>
  );
}
