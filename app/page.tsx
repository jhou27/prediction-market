import { getAllExperimentsWithStats } from '@/lib/queries';
import { ExperimentCard } from '@/components/ExperimentCard';

export const dynamic = 'force-dynamic';

export default function Home() {
  const experiments = getAllExperimentsWithStats();
  const running = experiments.filter(e => e.status === 'running');
  const pending = experiments.filter(e => e.status === 'pending');
  const completed = experiments.filter(e => e.status === 'completed');

  return (
    <div className="space-y-10 fade-in">
      <div>
        <h1 className="text-3xl font-bold text-white mb-1">AI Experiment Predictions</h1>
        <p className="text-slate-400">
          Predict whether AI experiments succeed. Track the wisdom of the crowd.
        </p>
      </div>

      {running.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-green-400 uppercase tracking-widest mb-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse inline-block" />
            Live Experiments
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {running.map(exp => <ExperimentCard key={exp.id} experiment={exp} />)}
          </div>
        </section>
      )}

      {pending.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-3">
            Upcoming
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pending.map(exp => <ExperimentCard key={exp.id} experiment={exp} />)}
          </div>
        </section>
      )}

      {completed.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-amber-400 uppercase tracking-widest mb-3">
            Resolved
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {completed.map(exp => <ExperimentCard key={exp.id} experiment={exp} />)}
          </div>
        </section>
      )}

      {experiments.length === 0 && (
        <div className="text-center py-20 text-slate-500">
          <p className="text-lg mb-4">No experiments yet.</p>
          <a href="/experiments/new" className="text-violet-400 hover:underline">Add the first one →</a>
        </div>
      )}
    </div>
  );
}
