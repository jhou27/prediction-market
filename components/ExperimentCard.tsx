'use client';

import Link from 'next/link';
import { ExperimentWithStats } from '@/lib/queries';
import { StatusBadge } from './StatusBadge';
import { PredictionBar } from './PredictionBar';

interface ExperimentCardProps {
  experiment: ExperimentWithStats;
}

export function ExperimentCard({ experiment: exp }: ExperimentCardProps) {
  const isRunning = exp.status === 'running';

  return (
    <Link href={`/experiments/${exp.id}`}>
      <div
        className={`
          relative bg-slate-800/60 border rounded-xl p-5 cursor-pointer
          transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/40
          ${isRunning
            ? 'border-green-500/60 shadow-lg shadow-green-500/10 running-glow'
            : 'border-slate-700/60 hover:border-slate-600'
          }
        `}
      >
        {isRunning && (
          <div className="absolute inset-0 rounded-xl ring-2 ring-green-500/30 animate-pulse pointer-events-none" />
        )}

        <div className="flex items-start justify-between gap-3 mb-3">
          <h3 className="font-semibold text-white text-sm leading-snug line-clamp-2 flex-1">
            {exp.title}
          </h3>
          <StatusBadge status={exp.status} result={exp.result} />
        </div>

        <div className="text-xs text-slate-400 mb-3 space-y-1">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500">Generator</span>
            <span className="text-violet-400 font-medium">{exp.generator_model}</span>
            <span className="text-slate-600 mx-0.5">→</span>
            <span className="text-slate-500">Receiver</span>
            <span className="text-cyan-400 font-medium">{exp.receiver_model}</span>
          </div>
          <p className="text-slate-400 line-clamp-2 leading-relaxed">{exp.target_behavior}</p>
        </div>

        {exp.median_probability !== null ? (
          <div className="mt-4 space-y-1">
            <div className="flex justify-between text-xs text-slate-500">
              <span>Median prediction</span>
              <span>{exp.prediction_count} vote{exp.prediction_count !== 1 ? 's' : ''}</span>
            </div>
            <PredictionBar probability={Math.round(exp.median_probability)} />
          </div>
        ) : (
          <p className="mt-4 text-xs text-slate-600 italic">No predictions yet</p>
        )}
      </div>
    </Link>
  );
}
