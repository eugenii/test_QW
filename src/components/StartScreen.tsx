import { useState, useEffect } from 'react';
import { LEVELS, getColors } from '../game/types';
import { getUnlockedLevels, getLevelStats } from '../game/database';

interface StartScreenProps {
  onSelectLevel: (levelId: string) => void;
  onShowResults: () => void;
}

export default function StartScreen({ onSelectLevel, onShowResults }: StartScreenProps) {
  const [unlockedLevels, setUnlockedLevels] = useState<Set<string>>(new Set(['0']));
  const [levelStats, setLevelStats] = useState<Record<string, { attempts: number; bestMoves: number | null }>>({});

  useEffect(() => {
    async function load() {
      const unlocked = await getUnlockedLevels();
      setUnlockedLevels(unlocked);

      const stats: Record<string, { attempts: number; bestMoves: number | null }> = {};
      for (const level of LEVELS) {
        const s = await getLevelStats(level.id);
        stats[level.id] = { attempts: s.attempts, bestMoves: s.bestMoves };
      }
      setLevelStats(stats);
    }
    load();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex flex-col items-center justify-center p-4">
      {/* Title */}
      <div className="text-center mb-8">
        <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400 mb-2">
          🎨 COLOR FLOOD
        </h1>
        <p className="text-gray-400 text-lg">Сделай поле монохромным!</p>
        <p className="text-gray-500 text-sm mt-2">Клик по клетке меняет цвет соседних</p>
      </div>

      {/* Level Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8 max-w-lg">
        {LEVELS.map((level) => {
          const isUnlocked = unlockedLevels.has(level.id);
          const stats = levelStats[level.id];
          const colors = getColors(level.numColors);

          return (
            <button
              key={level.id}
              onClick={() => isUnlocked && onSelectLevel(level.id)}
              disabled={!isUnlocked}
              className={`relative p-4 rounded-xl border-2 transition-all duration-200 ${
                isUnlocked
                  ? 'border-purple-500 hover:border-cyan-400 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/20 cursor-pointer bg-gray-800/80'
                  : 'border-gray-700 opacity-50 cursor-not-allowed bg-gray-800/40'
              }`}
            >
              {/* Mini preview */}
              <div
                className="grid gap-0.5 mb-2 justify-center"
                style={{
                  gridTemplateColumns: `repeat(${level.cols}, 1fr)`,
                  gridTemplateRows: `repeat(${level.rows}, 1fr)`,
                }}
              >
                {Array.from({ length: level.rows * level.cols }).map((_, i) => (
                  <div
                    key={i}
                    className="w-3 h-3 rounded-sm"
                    style={{ backgroundColor: colors[i % colors.length] }}
                  />
                ))}
              </div>

              <div className="text-white font-bold text-sm">{level.name}</div>
              <div className="text-gray-400 text-xs">
                {level.rows}×{level.cols} • {level.numColors} цвета
              </div>

              {stats && stats.attempts > 0 && (
                <div className="text-cyan-400 text-xs mt-1">
                  ★ Лучший: {stats.bestMoves} ходов
                </div>
              )}

              {!isUnlocked && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-900/60 rounded-xl">
                  <span className="text-2xl">🔒</span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Results Button */}
      <button
        onClick={onShowResults}
        className="px-6 py-3 bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-bold rounded-lg hover:from-purple-500 hover:to-cyan-500 transition-all duration-200 hover:scale-105 shadow-lg"
      >
        📊 Таблица результатов
      </button>
    </div>
  );
}
