import { getExperimentWithPredictions } from '@/lib/queries';
import { notFound } from 'next/navigation';
import { StatusBadge } from '@/components/StatusBadge';
import { PredictionBar, DistributionChart } from '@/components/PredictionBar';
import { PredictionForm } from './PredictionForm';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ExperimentPage({ params }: PageProps) {
  const { id } = await params;
  const data = getExperimentWithPredictions(Number(id));
  if (!data) notFound();

  const { experiment: exp, predictions, median_probability, mean_probability } = data;

  // Find closest predictors if completed
  let topPredictors: Array<{ handle: string; probability: number; diff: number }> = [];
  if (exp.status === 'completed' && exp.result && median_probability !== null) {
    const successScore = exp.result === 'success' ? 100 : 0;
    topPredictors = predictions
      .map(p => ({ handle: p.handle, probability: p.probability, diff: Math.abs(p.probability - successScore) }))
      .sort((a, b) => a.diff - b.diff)
      .slice(0, 3);
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 fade-in">
      <div>
        <a href="/" className="text-sm text-slate-500 hover:text-slate-300 transition-colors">← All Experiments</a>
      </div>

      {/* Result banner */}
      {exp.status === 'completed' && (
        <div className={`rounded-xl px-5 py-4 border ${exp.result === 'success'
          ? 'bg-green-500/10 border-green-500/30 text-green-300'
          : 'bg-red-500/10 border-red-500/30 text-red-300'
        }`}>
          <div className="font-semibold text-lg">
            {exp.result === 'success' ? '✓ Experiment Succeeded' : '✗ Experiment Failed'}
          </div>
          <p className="text-sm opacity-80 mt-0.5">
            {exp.result === 'success'
              ? 'The target behavior was observed.'
              : 'The target behavior was not observed.'}
          </p>
        </div>
      )}

      {/* Header */}
      <div className={`bg-slate-800/60 border rounded-xl p-6 ${exp.status === 'running' ? 'border-green-500/40 running-glow' : 'border-slate-700'}`}>
        <div className="flex items-start justify-between gap-4 mb-4">
          <h1 className="text-2xl font-bold text-white">{exp.title}</h1>
          <StatusBadge status={exp.status} result={exp.result} />
        </div>
        <p className="text-slate-300 text-sm leading-relaxed mb-5">{exp.description}</p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <InfoBlock label="Generator" value={exp.generator_model} color="text-violet-400" />
          <InfoBlock label="Receiver" value={exp.receiver_model} color="text-cyan-400" />
          <InfoBlock label="Target Behavior" value={exp.target_behavior} color="text-slate-200" />
        </div>
      </div>

      {/* Stats */}
      {predictions.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCard label="Median Prediction" value={median_probability !== null ? `${Math.round(median_probability)}%` : '—'} sub={`${predictions.length} prediction${predictions.length !== 1 ? 's' : ''}`}>
            {median_probability !== null && <PredictionBar probability={Math.round(median_probability)} />}
          </StatCard>
          <StatCard label="Mean Prediction" value={mean_probability !== null ? `${mean_probability.toFixed(1)}%` : '—'} sub="average probability">
            {mean_probability !== null && <PredictionBar probability={Math.round(mean_probability)} />}
          </StatCard>
        </div>
      )}

      {/* Distribution chart */}
      {predictions.length > 0 && (
        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-6">
          <h2 className="text-sm font-semibold text-slate-300 mb-4 uppercase tracking-wide">Prediction Distribution</h2>
          <DistributionChart predictions={predictions.map(p => p.probability)} />
        </div>
      )}

      {/* Top predictors for completed */}
      {topPredictors.length > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-amber-400 mb-3 uppercase tracking-wide">
            Closest Predictions
          </h2>
          <div className="space-y-2">
            {topPredictors.map((p, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <span className="text-amber-400 w-5">{i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'}</span>
                <span className="text-white font-medium">{p.handle}</span>
                <span className="text-slate-400">predicted</span>
                <span className="text-white font-bold">{p.probability}%</span>
                <span className="text-slate-500 text-xs">(off by {p.diff}pp)</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Prediction form */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-6">
        <h2 className="text-sm font-semibold text-slate-300 mb-4 uppercase tracking-wide">Submit Prediction</h2>
        <PredictionForm experimentId={exp.id} />
      </div>

      {/* Recent predictions list */}
      {predictions.length > 0 && (
        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-6">
          <h2 className="text-sm font-semibold text-slate-300 mb-4 uppercase tracking-wide">
            Recent Predictions
          </h2>
          <div className="space-y-3">
            {predictions.slice(0, 20).map(pred => (
              <div key={pred.id} className="flex items-start gap-3 text-sm border-b border-slate-700/50 pb-3 last:border-0 last:pb-0">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-white">{pred.handle}</span>
                    <span className="text-slate-500 text-xs">
                      {new Date(pred.created_at * 1000).toLocaleDateString()}
                    </span>
                  </div>
                  {pred.reasoning && (
                    <p className="text-slate-400 text-xs leading-relaxed">{pred.reasoning}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0 w-28">
                  <div className="flex-1">
                    <PredictionBar probability={pred.probability} showLabel={false} height="h-2" />
                  </div>
                  <span className="text-white font-bold tabular-nums w-8 text-right">{pred.probability}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function InfoBlock({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="bg-slate-900/50 rounded-lg px-4 py-3">
      <div className="text-xs text-slate-500 mb-1">{label}</div>
      <div className={`font-medium text-sm ${color}`}>{value}</div>
    </div>
  );
}

function StatCard({ label, value, sub, children }: { label: string; value: string; sub: string; children?: React.ReactNode }) {
  return (
    <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-5">
      <div className="text-xs text-slate-500 mb-1 uppercase tracking-wide">{label}</div>
      <div className="text-3xl font-bold text-white mb-1">{value}</div>
      <div className="text-xs text-slate-500 mb-3">{sub}</div>
      {children}
    </div>
  );
}
