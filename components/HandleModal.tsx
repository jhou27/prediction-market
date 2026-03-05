'use client';

import { useState, useEffect } from 'react';

interface HandleModalProps {
  onSave: (handle: string) => void;
}

export function HandleModal({ onSave }: HandleModalProps) {
  const [value, setValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (trimmed) onSave(trimmed);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-slate-800 border border-slate-600 rounded-2xl p-8 w-full max-w-sm shadow-2xl">
        <h2 className="text-xl font-bold text-white mb-2">Welcome</h2>
        <p className="text-slate-400 text-sm mb-6">
          Choose a handle to submit predictions. It&apos;s saved locally — no account needed.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            autoFocus
            type="text"
            value={value}
            onChange={e => setValue(e.target.value)}
            placeholder="e.g. skeptic42"
            maxLength={32}
            className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
          />
          <button
            type="submit"
            disabled={!value.trim()}
            className="w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-lg py-2.5 transition-colors"
          >
            Set Handle
          </button>
        </form>
      </div>
    </div>
  );
}

export function useHandle() {
  const [handle, setHandle] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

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

  return { handle, showModal, saveHandle };
}
