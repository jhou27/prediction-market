'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { HandleModal } from '@/components/HandleModal';
import { PredictionBar } from '@/components/PredictionBar';

interface PredictionFormProps {
  experimentId: number;
}

export function PredictionForm({ experimentId }: PredictionFormProps) {
  const router = useRouter();
  const [handle, setHandle] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [probability, setProbability] = useState(50);
  const [reasoning, setReasoning] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('prediction-handle');
    if (stored) {
      setHandle(stored);
    } else {
      setShowModal(true);
    }
  }, []);

  const saveHandle = (h: string) => {
    localStorage.setItem('prediction-handle', h);
    setHandle(h);
    setShowModal(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!handle) { setShowModal(true); return; }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/experiments/${experimentId}/predictions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ handle, probability, reasoning: reasoning || undefined }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Failed to submit');
        return;
      }
      setSuccess(true);
      setReasoning('');
      setTimeout(() => {
        setSuccess(false);
        router.refresh();
      }, 1200);
    } catch {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {showModal && <HandleModal onSave={saveHandle} />}
      <form onSubmit={handleSubmit} className="space-y-5">
        {success && (
          <div className="bg-green-500/10 border border-green-500/30 text-green-400 text-sm rounded-lg px-4 py-2">
            Prediction submitted!
          </div>
        )}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-4 py-2">
            {error}
          </div>
        )}

        <div className="flex items-center gap-2 text-sm">
          <span className="text-slate-400">Submitting as</span>
          <span className="text-white font-medium">{handle ?? '…'}</span>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="text-xs text-violet-400 hover:underline ml-1"
          >
            change
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <label className="font-medium text-slate-300">Probability of success</label>
            <span className="font-bold text-white">{probability}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={probability}
            onChange={e => setProbability(Number(e.target.value))}
            className="w-full accent-violet-500"
          />
          <PredictionBar probability={probability} showLabel={false} />
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-slate-300">
            Reasoning <span className="text-slate-500 font-normal">(optional)</span>
          </label>
          <textarea
            value={reasoning}
            onChange={e => setReasoning(e.target.value)}
            placeholder="Why do you think this experiment will or won't succeed?"
            rows={3}
            className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 text-sm resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-semibold rounded-lg py-2.5 transition-colors"
        >
          {loading ? 'Submitting…' : 'Submit Prediction'}
        </button>
      </form>
    </>
  );
}
