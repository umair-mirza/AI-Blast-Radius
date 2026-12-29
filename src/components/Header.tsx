import React from 'react';
import { RotateCcw } from 'lucide-react';
import { LLMConfig } from '../types';
import { BrandLogo } from './BrandLogo';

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
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Custom Brand Logo */}
        <button
          type="button"
          onClick={onResetToWizard}
          className="group text-left focus:outline-none"
        >
          <BrandLogo />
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
