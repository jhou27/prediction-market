'use client';

interface PredictionBarProps {
  probability: number;
  showLabel?: boolean;
  height?: string;
}

export function PredictionBar({ probability, showLabel = true, height = 'h-3' }: PredictionBarProps) {
  // Gradient: red (0) → yellow (50) → green (100)
  const getColor = (p: number) => {
    if (p < 30) return 'from-red-600 to-red-500';
    if (p < 50) return 'from-orange-500 to-yellow-500';
    if (p < 70) return 'from-yellow-500 to-lime-500';
    return 'from-lime-500 to-green-500';
  };

  return (
    <div className="flex items-center gap-2">
      <div className={`flex-1 bg-slate-700/50 rounded-full overflow-hidden ${height}`}>
        <div
          className={`${height} bg-gradient-to-r ${getColor(probability)} rounded-full transition-all duration-500`}
          style={{ width: `${probability}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-sm font-bold tabular-nums w-10 text-right text-slate-200">
          {probability}%
        </span>
      )}
    </div>
  );
}

interface DistributionChartProps {
  predictions: number[];
}

export function DistributionChart({ predictions }: DistributionChartProps) {
  // Bucket into 10% ranges: [0-9], [10-19], ..., [90-100]
  const buckets = Array.from({ length: 10 }, (_, i) => ({
    label: `${i * 10}–${i * 10 + 9}`,
    count: 0,
  }));

  for (const p of predictions) {
    const idx = Math.min(Math.floor(p / 10), 9);
    buckets[idx].count++;
  }

  const max = Math.max(...buckets.map(b => b.count), 1);

  return (
    <div className="space-y-1.5">
      {buckets.map((bucket, i) => (
        <div key={i} className="flex items-center gap-2 text-xs">
          <span className="w-12 text-right text-slate-400 shrink-0">{bucket.label}%</span>
          <div className="flex-1 bg-slate-700/50 rounded h-5 overflow-hidden">
            <div
              className="h-5 bg-gradient-to-r from-violet-600 to-purple-500 rounded transition-all duration-500"
              style={{ width: `${(bucket.count / max) * 100}%` }}
            />
          </div>
          <span className="w-4 text-slate-400 tabular-nums">{bucket.count}</span>
        </div>
      ))}
    </div>
  );
}
