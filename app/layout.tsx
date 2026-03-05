import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Experiment Prediction Market',
  description: 'Predict outcomes of AI-to-AI experiments',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0d1117] text-slate-100 antialiased">
        <nav className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-40">
          <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
            <a href="/" className="flex items-center gap-2 font-bold text-white">
              <span className="text-xl">⚗️</span>
              <span>AI Experiment Market</span>
            </a>
            <a
              href="/experiments/new"
              className="text-sm bg-violet-600 hover:bg-violet-500 text-white px-4 py-1.5 rounded-lg font-medium transition-colors"
            >
              + Add Experiment
            </a>
          </div>
        </nav>
        <main className="max-w-6xl mx-auto px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
