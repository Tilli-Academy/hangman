import { Pool } from 'pg';

// Use DATABASE_URL from env or default for Docker
const databaseUrl = (process.env.DATABASE_URL || 'postgresql://hangman:hangman123@localhost:15432/hangman_db')
  .replace('postgresql+asyncpg://', 'postgresql://');

const pool = new Pool({ connectionString: databaseUrl });

const WORDS_BY_DIFFICULTY: Record<string, string[]> = {
  easy: [
    'cat', 'dog', 'sun', 'moon', 'tree', 'bird', 'fish', 'star',
    'book', 'door', 'rain', 'snow', 'wind', 'fire', 'home', 'love',
    'time', 'hand', 'foot', 'eye', 'face', 'hair', 'head', 'nose',
    'lion', 'bear', 'wolf', 'frog', 'duck', 'swan', 'crow', 'hawk',
  ],
  medium: [
    'apple', 'banana', 'tiger', 'python', 'orange', 'grape',
    'window', 'garden', 'summer', 'winter', 'flower', 'bridge',
    'castle', 'island', 'jungle', 'desert', 'forest', 'mountain',
    'planet', 'rocket', 'clouds', 'spring', 'autumn', 'valley',
    'rabbit', 'turtle', 'monkey', 'parrot', 'penguin', 'dolphin',
    'guitar', 'piano', 'violin', 'drums', 'trumpet', 'flute',
  ],
  hard: [
    'elephant', 'butterfly', 'kangaroo', 'crocodile', 'rhinoceros',
    'xylophone', 'saxophone', 'hamburger', 'chocolate', 'strawberry',
    'pineapple', 'watermelon', 'blueberry', 'raspberry', 'blackberry',
    'basketball', 'football', 'volleyball', 'baseball', 'skateboard',
    'computer', 'keyboard', 'telephone', 'television', 'microwave',
    'universe', 'dinosaur', 'treasure', 'adventure', 'champion',
    'knowledge', 'symphony', 'harmony', 'mystery', 'wonderful',
  ],
};

const WORDS_BY_CATEGORY: Record<string, string[]> = {
  animals: [
    'cat', 'dog', 'lion', 'tiger', 'bear', 'wolf', 'elephant', 'monkey',
    'rabbit', 'turtle', 'bird', 'fish', 'frog', 'duck', 'swan', 'crow',
    'hawk', 'parrot', 'penguin', 'dolphin', 'kangaroo', 'crocodile',
    'rhinoceros', 'butterfly',
  ],
  fruits: [
    'apple', 'banana', 'orange', 'grape', 'strawberry', 'pineapple',
    'watermelon', 'blueberry', 'raspberry', 'blackberry',
  ],
  nature: [
    'sun', 'moon', 'star', 'tree', 'flower', 'mountain', 'valley',
    'forest', 'jungle', 'desert', 'island', 'clouds', 'rain', 'snow',
    'wind', 'fire',
  ],
  music: [
    'guitar', 'piano', 'violin', 'drums', 'trumpet', 'flute',
    'xylophone', 'saxophone', 'symphony', 'harmony',
  ],
  sports: [
    'basketball', 'football', 'volleyball', 'baseball', 'skateboard',
  ],
  food: [
    'hamburger', 'chocolate',
  ],
  technology: [
    'computer', 'keyboard', 'telephone', 'television', 'microwave',
    'rocket', 'python',
  ],
  general: [
    'book', 'door', 'home', 'love', 'time', 'hand', 'foot', 'eye',
    'face', 'hair', 'head', 'nose', 'window', 'garden', 'summer',
    'winter', 'spring', 'autumn', 'bridge', 'castle', 'planet',
    'universe', 'dinosaur', 'treasure', 'adventure', 'champion',
    'knowledge', 'mystery', 'wonderful',
  ],
};

function categorizeWord(word: string): string {
  for (const [category, words] of Object.entries(WORDS_BY_CATEGORY)) {
    if (words.includes(word)) return category;
  }
  return 'general';
}

function determineDifficulty(word: string): string {
  if (word.length <= 4) return 'easy';
  if (word.length <= 6) return 'medium';
  return 'hard';
}

async function seedWords() {
  console.log('Seeding words...');

  const allWords = new Set<string>();
  for (const words of Object.values(WORDS_BY_DIFFICULTY)) {
    for (const w of words) allWords.add(w);
  }

  console.log(`Total unique words to seed: ${allWords.size}`);

  const existing = await pool.query('SELECT word FROM words');
  const existingWords = new Set(existing.rows.map((r: any) => r.word));

  let added = 0;
  for (const word of allWords) {
    if (!existingWords.has(word.toLowerCase())) {
      const difficulty = determineDifficulty(word);
      const category = categorizeWord(word);
      await pool.query(
        'INSERT INTO words (word, difficulty, category) VALUES ($1, $2, $3)',
        [word.toLowerCase(), difficulty, category],
      );
      added++;
    }
  }

  console.log(`Added ${added} new words`);

  const stats = await pool.query('SELECT difficulty, COUNT(*) as count FROM words GROUP BY difficulty');
  console.log('\nWord Statistics:');
  const total = await pool.query('SELECT COUNT(*) as count FROM words');
  console.log(`Total words in database: ${total.rows[0].count}`);
  for (const row of stats.rows) {
    console.log(`  ${row.difficulty}: ${row.count}`);
  }

  const catStats = await pool.query('SELECT category, COUNT(*) as count FROM words GROUP BY category ORDER BY category');
  console.log('\nBy Category:');
  for (const row of catStats.rows) {
    console.log(`  ${row.category}: ${row.count}`);
  }
}

async function main() {
  console.log('Starting database seeding...');
  console.log(`Database URL: ${databaseUrl}\n`);

  try {
    await seedWords();
    console.log('\nDatabase seeding completed successfully!');
  } catch (err) {
    console.error('\nError during seeding:', err);
    throw err;
  } finally {
    await pool.end();
  }
}

main();
