import initSqlJs, { Database } from 'sql.js';
import { GameResult } from './types';

let db: Database | null = null;

const DB_KEY = 'arcade_color_game_db';

async function initDatabase(): Promise<Database> {
  if (db) return db;

  const SQL = await initSqlJs({
    locateFile: (file: string) => `https://sql.js.org/dist/${file}`,
  });

  // Try to load existing database from localStorage
  const savedDb = localStorage.getItem(DB_KEY);
  if (savedDb) {
    const binaryString = atob(savedDb);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    db = new SQL.Database(bytes);
  } else {
    db = new SQL.Database();
  }

  // Create tables
  db.run(`
    CREATE TABLE IF NOT EXISTS results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      level_id TEXT NOT NULL,
      moves INTEGER NOT NULL,
      time_seconds REAL NOT NULL,
      completed_at TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS progress (
      level_id TEXT PRIMARY KEY,
      best_moves INTEGER,
      best_time REAL,
      unlocked INTEGER DEFAULT 1
    )
  `);

  saveDatabase();
  return db;
}

function saveDatabase(): void {
  if (!db) return;
  const data = db.export();
  const binaryString = Array.from(data, (byte: number) => String.fromCharCode(byte)).join('');
  localStorage.setItem(DB_KEY, btoa(binaryString));
}

export async function saveResult(result: GameResult): Promise<void> {
  const database = await initDatabase();

  database.run(
    'INSERT INTO results (level_id, moves, time_seconds, completed_at) VALUES (?, ?, ?, ?)',
    [result.levelId, result.moves, result.timeSeconds, result.completedAt]
  );

  // Update progress (best score)
  const existing = database.exec(
    `SELECT best_moves, best_time FROM progress WHERE level_id = '${result.levelId}'`
  );

  if (existing.length > 0 && existing[0].values.length > 0) {
    const bestMoves = existing[0].values[0][0] as number;
    const bestTime = existing[0].values[0][1] as number;

    if (result.moves < bestMoves || result.timeSeconds < bestTime) {
      database.run(
        'UPDATE progress SET best_moves = MIN(best_moves, ?), best_time = MIN(best_time, ?) WHERE level_id = ?',
        [result.moves, result.timeSeconds, result.levelId]
      );
    }
  } else {
    database.run(
      'INSERT INTO progress (level_id, best_moves, best_time, unlocked) VALUES (?, ?, ?, 1)',
      [result.levelId, result.moves, result.timeSeconds]
    );
  }

  // Unlock next level
  unlockNextLevel(result.levelId);

  saveDatabase();
}

function unlockNextLevel(currentLevelId: string): void {
  if (!db) return;

  const levelOrder = ['0', '1', '2', '3', '4.1', '4.2', '4.3', '4.4'];
  const currentIndex = levelOrder.indexOf(currentLevelId);

  if (currentIndex >= 0 && currentIndex < levelOrder.length - 1) {
    const nextLevelId = levelOrder[currentIndex + 1];
    const existing = db.exec(
      `SELECT level_id FROM progress WHERE level_id = '${nextLevelId}'`
    );

    if (existing.length === 0 || existing[0].values.length === 0) {
      db.run(
        'INSERT INTO progress (level_id, best_moves, best_time, unlocked) VALUES (?, NULL, NULL, 1)',
        [nextLevelId]
      );
    } else {
      db.run('UPDATE progress SET unlocked = 1 WHERE level_id = ?', [nextLevelId]);
    }
  }
}

export async function getAllResults(): Promise<GameResult[]> {
  const database = await initDatabase();
  const results = database.exec('SELECT id, level_id, moves, time_seconds, completed_at FROM results ORDER BY completed_at DESC');

  if (results.length === 0) return [];

  return results[0].values.map((row) => ({
    id: row[0] as number,
    levelId: row[1] as string,
    moves: row[2] as number,
    timeSeconds: row[3] as number,
    completedAt: row[4] as string,
  }));
}

export async function getBestResult(levelId: string): Promise<GameResult | null> {
  const database = await initDatabase();
  const results = database.exec(
    `SELECT id, level_id, moves, time_seconds, completed_at FROM results WHERE level_id = '${levelId}' ORDER BY moves ASC LIMIT 1`
  );

  if (results.length === 0 || results[0].values.length === 0) return null;

  const row = results[0].values[0];
  return {
    id: row[0] as number,
    levelId: row[1] as string,
    moves: row[2] as number,
    timeSeconds: row[3] as number,
    completedAt: row[4] as string,
  };
}

export async function getUnlockedLevels(): Promise<Set<string>> {
  const database = await initDatabase();
  const results = database.exec('SELECT level_id FROM progress WHERE unlocked = 1');

  const unlocked = new Set<string>();
  unlocked.add('0'); // Level 0 is always unlocked

  if (results.length > 0) {
    for (const row of results[0].values) {
      unlocked.add(row[0] as string);
    }
  }

  return unlocked;
}

export async function getLevelStats(levelId: string): Promise<{ attempts: number; bestMoves: number | null; bestTime: number | null }> {
  const database = await initDatabase();
  const results = database.exec(
    `SELECT COUNT(*), MIN(moves), MIN(time_seconds) FROM results WHERE level_id = '${levelId}'`
  );

  if (results.length === 0 || results[0].values.length === 0) {
    return { attempts: 0, bestMoves: null, bestTime: null };
  }

  const row = results[0].values[0];
  return {
    attempts: row[0] as number,
    bestMoves: row[1] as number | null,
    bestTime: row[2] as number | null,
  };
}

export async function resetDatabase(): Promise<void> {
  localStorage.removeItem(DB_KEY);
  db = null;
  await initDatabase();
}
