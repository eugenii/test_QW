import { useState, useEffect } from 'react';
import { getAllResults, resetDatabase } from '../game/database';
import { GameResult, LEVELS } from '../game/types';

interface ResultsScreenProps {
  onBack: () => void;
}

export default function ResultsScreen({ onBack }: ResultsScreenProps) {
  const [results, setResults] = useState<GameResult[]>([]);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    async function load() {
      const allResults = await getAllResults();
      setResults(allResults);
    }
    load();
  }, []);

  const filteredResults = filter === 'all'
    ? results
    : results.filter(r => r.levelId === filter);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleReset = async () => {
    if (confirm('Вы уверены? Все результаты будут удалены!')) {
      await resetDatabase();
      setResults([]);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex flex-col items-center p-4 pt-8">
      {/* Header */}
      <div className="w-full max-w-2xl mb-6">
        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors"
          >
            ← Назад
          </button>
          <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">
            📊 Результаты
          </h2>
          <button
            onClick={handleReset}
            className="px-4 py-2 bg-red-900/50 text-red-300 rounded-lg hover:bg-red-800/50 transition-colors text-sm"
          >
            🗑 Сброс
          </button>
        </div>
      </div>

      {/* Filter */}
      <div className="w-full max-w-2xl mb-4">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filter === 'all'
                ? 'bg-cyan-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            Все
          </button>
          {LEVELS.map(level => (
            <button
              key={level.id}
              onClick={() => setFilter(level.id)}
              className={`px-3 py-1 rounded-full text-sm transition-colors ${
                filter === level.id
                  ? 'bg-cyan-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              {level.name}
            </button>
          ))}
        </div>
      </div>

      {/* Results Table */}
      <div className="w-full max-w-2xl bg-gray-800/50 rounded-2xl border border-gray-700 overflow-hidden">
        {filteredResults.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <div className="text-4xl mb-2">🏆</div>
            <p>Пока нет результатов</p>
            <p className="text-sm mt-1">Сыграйте, чтобы увидеть свои результаты здесь!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="px-4 py-3 text-left text-gray-400 text-sm font-medium">#</th>
                  <th className="px-4 py-3 text-left text-gray-400 text-sm font-medium">Уровень</th>
                  <th className="px-4 py-3 text-center text-gray-400 text-sm font-medium">Ходы</th>
                  <th className="px-4 py-3 text-center text-gray-400 text-sm font-medium">Время</th>
                  <th className="px-4 py-3 text-right text-gray-400 text-sm font-medium">Дата</th>
                </tr>
              </thead>
              <tbody>
                {filteredResults.map((result, index) => {
                  const level = LEVELS.find(l => l.id === result.levelId);
                  return (
                    <tr key={result.id} className="border-b border-gray-700/50 hover:bg-gray-700/30">
                      <td className="px-4 py-3 text-gray-500 text-sm">{index + 1}</td>
                      <td className="px-4 py-3">
                        <span className="text-white font-medium">{level?.name || result.levelId}</span>
                        <span className="text-gray-500 text-xs ml-2">
                          ({level?.rows}×{level?.cols})
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="text-cyan-400 font-bold">{result.moves}</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="text-purple-400 font-bold">{formatTime(result.timeSeconds)}</span>
                      </td>
                      <td className="px-4 py-3 text-right text-gray-400 text-sm">
                        {new Date(result.completedAt).toLocaleDateString('ru-RU', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Summary */}
      {results.length > 0 && (
        <div className="w-full max-w-2xl mt-4 grid grid-cols-3 gap-4">
          <div className="bg-gray-800/50 rounded-xl p-4 text-center border border-gray-700">
            <div className="text-2xl font-bold text-cyan-400">{results.length}</div>
            <div className="text-gray-400 text-sm">Игр сыграно</div>
          </div>
          <div className="bg-gray-800/50 rounded-xl p-4 text-center border border-gray-700">
            <div className="text-2xl font-bold text-purple-400">
              {Math.min(...results.map(r => r.moves))}
            </div>
            <div className="text-gray-400 text-sm">Лучший (ходы)</div>
          </div>
          <div className="bg-gray-800/50 rounded-xl p-4 text-center border border-gray-700">
            <div className="text-2xl font-bold text-green-400">
              {new Set(results.map(r => r.levelId)).size}
            </div>
            <div className="text-gray-400 text-sm">Уровней пройдено</div>
          </div>
        </div>
      )}
    </div>
  );
}
