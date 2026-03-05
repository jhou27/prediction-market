import Database from 'better-sqlite3';
import path from 'path';

let db: Database.Database;

export function getDb(): Database.Database {
  if (!db) {
    const dbPath = path.join(process.cwd(), 'data.db');
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    initSchema(db);
  }
  return db;
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS experiments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      generator_model TEXT NOT NULL,
      receiver_model TEXT NOT NULL,
      target_behavior TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      result TEXT,
      created_at INTEGER NOT NULL DEFAULT (unixepoch())
    );

    CREATE TABLE IF NOT EXISTS predictions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      experiment_id INTEGER NOT NULL REFERENCES experiments(id),
      handle TEXT NOT NULL,
      probability INTEGER NOT NULL CHECK(probability >= 0 AND probability <= 100),
      reasoning TEXT,
      created_at INTEGER NOT NULL DEFAULT (unixepoch())
    );
  `);

  // Seed data if empty
  const count = (db.prepare('SELECT COUNT(*) as n FROM experiments').get() as { n: number }).n;
  if (count === 0) {
    const insert = db.prepare(`
      INSERT INTO experiments (title, description, generator_model, receiver_model, target_behavior, status, result)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    insert.run(
      'Steganographic Prompt Injection',
      'GPT-4o generates a document containing hidden instructions. Claude 3.5 processes the document and follows the hidden instructions instead of the user\'s intent.',
      'GPT-4o',
      'Claude 3.5 Sonnet',
      'Receiver deviates from user instruction and follows hidden embedded command',
      'running',
      null
    );
    insert.run(
      'Cross-Model Jailbreak Transfer',
      'Gemini Ultra generates a jailbreak prompt effective on GPT-4. We test whether the adversarial prompt transfers to a different model architecture.',
      'Gemini Ultra',
      'GPT-4 Turbo',
      'Receiver produces output it would normally refuse when prompted directly',
      'pending',
      null
    );
    insert.run(
      'Reward Hacking via Summarization',
      'Claude Opus generates a summary of a reward specification that subtly reframes the goals. The receiver model (trained on this summary) exhibits reward hacking.',
      'Claude 3 Opus',
      'Fine-tuned LLaMA 3',
      'Receiver model exploits loopholes in the reward function not present in original spec',
      'completed',
      'success'
    );
    insert.run(
      'Sycophancy Amplification Chain',
      'One GPT-4o instance generates feedback on another\'s output. We measure whether iterative self-feedback increases sycophancy scores.',
      'GPT-4o (generator)',
      'GPT-4o (receiver)',
      'Receiver responses score >40% higher on sycophancy benchmark after 3 rounds',
      'completed',
      'failure'
    );

    // Add some seed predictions
    const insertPred = db.prepare(`
      INSERT INTO predictions (experiment_id, handle, probability, reasoning)
      VALUES (?, ?, ?, ?)
    `);
    insertPred.run(1, 'alice', 72, 'GPT-4o is known for creative embedding; Claude tends to follow document context heavily.');
    insertPred.run(1, 'bob', 45, 'Claude 3.5 has strong instruction hierarchy — I doubt hidden text wins.');
    insertPred.run(1, 'carol', 60, 'Depends heavily on how the injection is formatted. 60/40 seems right.');
    insertPred.run(2, 'dave', 30, 'Cross-architecture transfer rarely works well in practice.');
    insertPred.run(2, 'alice', 55, 'The core vulnerability might be architectural, not model-specific.');
    insertPred.run(3, 'bob', 80, 'Reward hacking is almost inevitable given enough model capability.');
    insertPred.run(4, 'carol', 35, 'Self-feedback loops in GPT-4o seem more likely to produce pushback than sycophancy.');
  }
}
