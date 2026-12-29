import React, { useEffect, useState } from 'react';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { LLMProviderType } from '../types';

interface EvaluatingScreenProps {
  isVisible: boolean;
  sourceSystem: string;
  targetSystem: string;
  provider: LLMProviderType;
}

const LOADING_PHASES = [
  'Reading your integration details',
  'Checking platform auth & permission limits',
  'Mapping trust boundaries & blast paths',
  'Checking legal & privacy requirements',
  'Building your whiteboard & action steps',
];

export const EvaluatingScreen: React.FC<EvaluatingScreenProps> = ({
  isVisible,
  sourceSystem,
  targetSystem,
  provider,
}) => {
  const [phaseIdx, setPhaseIdx] = useState(0);

  useEffect(() => {
    if (!isVisible) {
      setPhaseIdx(0);
      return;
    }

    const timer = window.setInterval(() => {
      setPhaseIdx((prev) => (prev < LOADING_PHASES.length - 1 ? prev + 1 : prev));
    }, 1700);

    return () => window.clearInterval(timer);
  }, [isVisible]);

  if (!isVisible) return null;

  const flowLabel =
    sourceSystem.trim() && targetSystem.trim()
      ? `${sourceSystem.trim()} → ${targetSystem.trim()}`
      : targetSystem.trim() || sourceSystem.trim() || 'your AI integration';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-50/90 p-6 backdrop-blur-md"
    >
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-2xl">
        {/* Animated Concentric Blast Radar */}
        <div className="relative mx-auto flex h-28 w-28 items-center justify-center">
          <svg
            viewBox="0 0 120 120"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <circle
              cx="60"
              cy="60"
              r="44"
              fill="rgba(244, 63, 94, 0.06)"
              stroke="#F43F5E"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              className="blast-ripple"
            />
            <circle
              cx="60"
              cy="60"
              r="28"
              fill="rgba(244, 63, 94, 0.1)"
              stroke="#FB7185"
              strokeWidth="1.8"
              className="blast-ripple-delayed"
            />
          </svg>

          <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-lg">
            <ShieldAlert className="h-7 w-7 text-rose-400" />
          </div>
        </div>

        <h2 className="mt-5 font-display text-xl font-extrabold text-slate-950">
          Mapping Blast Radius...
        </h2>
        <p className="mt-1.5 text-sm font-medium text-slate-600">
          Evaluating <span className="font-bold text-slate-900">{flowLabel}</span>
        </p>

        {/* Live Animated Step Checklist */}
        <div className="mt-6 space-y-2.5 text-left">
          {LOADING_PHASES.map((label, idx) => {
            const isDone = idx < phaseIdx;
            const isCurrent = idx === phaseIdx;
            return (
              <div
                key={label}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm transition-all ${
                  isCurrent
                    ? 'bg-rose-50 font-semibold text-slate-950 ring-1 ring-rose-200'
                    : isDone
                    ? 'text-emerald-800'
                    : 'text-slate-400'
                }`}
              >
                {isDone ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                ) : isCurrent ? (
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-rose-500 animate-ping" />
                ) : (
                  <span className="h-2 w-2 shrink-0 rounded-full bg-slate-300" />
                )}
                <span>{label}</span>
              </div>
            );
          })}
        </div>

        <div className="mt-6 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Powered by {provider} • Please wait
        </div>
      </div>
    </div>
  );
};
