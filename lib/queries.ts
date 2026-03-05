import { getDb } from './db';

export interface Experiment {
  id: number;
  title: string;
  description: string;
  generator_model: string;
  receiver_model: string;
  target_behavior: string;
  status: 'pending' | 'running' | 'completed';
  result: 'success' | 'failure' | null;
  created_at: number;
}

export interface ExperimentWithStats extends Experiment {
  prediction_count: number;
  median_probability: number | null;
  mean_probability: number | null;
}

export interface Prediction {
  id: number;
  experiment_id: number;
  handle: string;
  probability: number;
  reasoning: string | null;
  created_at: number;
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

export function getAllExperimentsWithStats(): ExperimentWithStats[] {
  const db = getDb();
  const experiments = db.prepare(`
    SELECT e.*, COUNT(p.id) as prediction_count, AVG(p.probability) as mean_probability
    FROM experiments e
    LEFT JOIN predictions p ON p.experiment_id = e.id
    GROUP BY e.id
    ORDER BY
      CASE e.status WHEN 'running' THEN 0 WHEN 'pending' THEN 1 ELSE 2 END,
      e.created_at DESC
  `).all() as (Experiment & { prediction_count: number; mean_probability: number | null })[];

  return experiments.map(exp => {
    const probs = db.prepare('SELECT probability FROM predictions WHERE experiment_id = ?')
      .all(exp.id) as { probability: number }[];
    return {
      ...exp,
      median_probability: median(probs.map(p => p.probability)),
    };
  });
}

export function getExperimentById(id: number): Experiment | null {
  const db = getDb();
  return db.prepare('SELECT * FROM experiments WHERE id = ?').get(id) as Experiment | null;
}

export function getExperimentWithPredictions(id: number): {
  experiment: Experiment;
  predictions: Prediction[];
  median_probability: number | null;
  mean_probability: number | null;
} | null {
  const db = getDb();
  const experiment = db.prepare('SELECT * FROM experiments WHERE id = ?').get(id) as Experiment | null;
  if (!experiment) return null;

  const predictions = db.prepare(
    'SELECT * FROM predictions WHERE experiment_id = ? ORDER BY created_at DESC'
  ).all(id) as Prediction[];

  const probs = predictions.map(p => p.probability);
  return {
    experiment,
    predictions,
    median_probability: median(probs),
    mean_probability: probs.length > 0 ? probs.reduce((a, b) => a + b, 0) / probs.length : null,
  };
}

export function createExperiment(data: {
  title: string;
  description: string;
  generator_model: string;
  receiver_model: string;
  target_behavior: string;
}): Experiment {
  const db = getDb();
  const result = db.prepare(`
    INSERT INTO experiments (title, description, generator_model, receiver_model, target_behavior)
    VALUES (?, ?, ?, ?, ?)
  `).run(data.title, data.description, data.generator_model, data.receiver_model, data.target_behavior);
  return db.prepare('SELECT * FROM experiments WHERE id = ?').get(result.lastInsertRowid) as Experiment;
}

export function updateExperiment(id: number, data: { status?: string; result?: string }): Experiment | null {
  const db = getDb();
  const fields: string[] = [];
  const values: unknown[] = [];
  if (data.status !== undefined) { fields.push('status = ?'); values.push(data.status); }
  if (data.result !== undefined) { fields.push('result = ?'); values.push(data.result); }
  if (fields.length === 0) return getExperimentById(id);
  values.push(id);
  db.prepare(`UPDATE experiments SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  return getExperimentById(id);
}

export function createPrediction(data: {
  experiment_id: number;
  handle: string;
  probability: number;
  reasoning?: string;
}): Prediction {
  const db = getDb();
  const result = db.prepare(`
    INSERT INTO predictions (experiment_id, handle, probability, reasoning)
    VALUES (?, ?, ?, ?)
  `).run(data.experiment_id, data.handle, data.probability, data.reasoning ?? null);
  return db.prepare('SELECT * FROM predictions WHERE id = ?').get(result.lastInsertRowid) as Prediction;
}
