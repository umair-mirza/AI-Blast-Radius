import React from 'react';
import { RotateCcw } from 'lucide-react';
import { LLMConfig } from '../types';

interface HeaderProps {
  llmConfig: LLMConfig;
  hasReport: boolean;
  onResetToWizard: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  llmConfig,
  hasReport,
  onResetToWizard,
}) => {
  const isKeyConfigured = Boolean(llmConfig.apiKey.trim());

  const providerLabels: Record<string, string> = {
    gemini: 'Gemini',
    openai: 'OpenAI',
    anthropic: 'Claude',
    'openai-compatible': 'Custom LLM',
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Crisp Minimal Brand */}
        <button
          type="button"
          onClick={onResetToWizard}
          className="group flex items-center gap-2.5 focus:outline-none"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 shadow-sm transition-transform group-hover:scale-105">
            <svg viewBox="0 0 28 28" className="h-5 w-5" fill="none">
              <circle cx="14" cy="14" r="10.5" stroke="#FB7185" strokeWidth="1.5" strokeDasharray="3 2.5" opacity="0.7" />
              <circle cx="14" cy="14" r="6.5" stroke="#F43F5E" strokeWidth="1.8" />
              <circle cx="14" cy="14" r="2.8" fill="#F43F5E" />
            </svg>
          </div>
          <span className="font-display text-base font-bold tracking-tight text-slate-900">
            AI<span className="text-rose-600">BlastRadius</span>
          </span>
        </button>

        {/* Minimal Right Controls */}
        <div className="flex items-center gap-2">
          {hasReport && (
            <button
              type="button"
              onClick={onResetToWizard}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>New Evaluation</span>
            </button>
          )}

          <div
            title={
              isKeyConfigured
                ? llmConfig.model
                  ? `Custom model: ${llmConfig.model}`
                  : 'Using automatic multi-model fallback chain (set VITE_LLM_MODEL in .env to pin a custom model)'
                : 'Add VITE_LLM_API_KEY in .env and restart dev server'
            }
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${
              isKeyConfigured
                ? 'border-emerald-200/80 bg-emerald-50/70 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isKeyConfigured ? 'bg-emerald-500' : 'bg-rose-500 animate-pulse'
              }`}
            />
            <span>
              {isKeyConfigured ? `${providerLabels[llmConfig.provider]} Ready` : 'No .env Key'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
