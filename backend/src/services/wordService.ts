import { query, queryOne } from '../db/pool';
import { DbWord } from '../types/database';
import { HttpError } from '../utils/errors';

export async function getRandomWord(
  difficulty?: string,
  category?: string,
): Promise<DbWord> {
  const conditions: string[] = ['is_active = true'];
  const params: any[] = [];
  let paramIndex = 1;

  if (difficulty) {
    conditions.push(`difficulty = $${paramIndex++}`);
    params.push(difficulty);
  }

  if (category) {
    conditions.push(`category = $${paramIndex++}`);
    params.push(category);
  }

  const whereClause = conditions.join(' AND ');
  const word = await queryOne<DbWord>(
    `SELECT * FROM words WHERE ${whereClause} ORDER BY random() LIMIT 1`,
    params,
  );

  if (!word) {
    throw new HttpError(404, `No words found for difficulty=${difficulty}, category=${category}`);
  }

  // Increment usage count
  await query('UPDATE words SET usage_count = usage_count + 1 WHERE id = $1', [word.id]);

  return word;
}

export async function getWordById(wordId: number): Promise<DbWord | null> {
  return queryOne<DbWord>('SELECT * FROM words WHERE id = $1', [wordId]);
}
