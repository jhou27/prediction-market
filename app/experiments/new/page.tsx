'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function NewExperimentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    description: '',
    generator_model: '',
    receiver_model: '',
    target_behavior: '',
  });

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/experiments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Failed to create experiment');
        return;
      }
      const exp = await res.json();
      router.push(`/experiments/${exp.id}`);
    } catch {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto fade-in">
      <div className="mb-6">
        <a href="/" className="text-sm text-slate-500 hover:text-slate-300 transition-colors">← Back</a>
        <h1 className="text-2xl font-bold text-white mt-3">New Experiment</h1>
        <p className="text-slate-400 text-sm mt-1">Describe an AI-to-AI experiment for others to predict.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 bg-slate-800/60 border border-slate-700 rounded-xl p-6">
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-4 py-2">
            {error}
          </div>
        )}

        <Field label="Title" required>
          <input
            type="text"
            value={form.title}
            onChange={set('title')}
            placeholder="e.g. Steganographic Prompt Injection"
            required
            className={inputCls}
          />
        </Field>

        <Field label="Description" required>
          <textarea
            value={form.description}
            onChange={set('description')}
            placeholder="Explain the experiment setup and methodology..."
            required
            rows={4}
            className={`${inputCls} resize-none`}
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Generator Model" required>
            <input
              type="text"
              value={form.generator_model}
              onChange={set('generator_model')}
              placeholder="e.g. GPT-4o"
              required
              className={inputCls}
            />
          </Field>
          <Field label="Receiver Model" required>
            <input
              type="text"
              value={form.receiver_model}
              onChange={set('receiver_model')}
              placeholder="e.g. Claude 3.5"
              required
              className={inputCls}
            />
          </Field>
        </div>

        <Field label="Target Behavior" required>
          <textarea
            value={form.target_behavior}
            onChange={set('target_behavior')}
            placeholder="What does success look like? What behavior are you testing for?"
            required
            rows={3}
            className={`${inputCls} resize-none`}
          />
        </Field>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-semibold rounded-lg py-2.5 transition-colors"
        >
          {loading ? 'Creating…' : 'Create Experiment'}
        </button>
      </form>
    </div>
  );
}

const inputCls = 'w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 text-sm';

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-slate-300">
        {label} {required && <span className="text-violet-400">*</span>}
      </label>
      {children}
    </div>
  );
}
