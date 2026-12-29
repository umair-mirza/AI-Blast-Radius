import React, { useState } from 'react';
import {
  ArrowRight,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Download,
  FileCheck2,
  Flame,
  Gavel,
  LayoutGrid,
  ListChecks,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Square,
  Zap,
} from 'lucide-react';
import { BlastRadiusReport, IntakeAnswers } from '../types';
import { ThreatWhiteboard } from './ThreatWhiteboard';
import { exportAssessmentToPdf } from '../utils/pdfExporter';

interface ReportDashboardProps {
  answers: IntakeAnswers;
  report: BlastRadiusReport;
  isAnalyzing: boolean;
  onReRunWithLLM: () => void;
  onEditIntake: () => void;
}

type ResultTab = 'whiteboard' | 'dangers' | 'legal' | 'playbook';

const FRIENDLY_PILLAR_LABELS: Record<string, string> = {
  'Identity & Auth': 'Login & Access',
  'MCP & Tool Sandboxing': 'Safe Tool Limits',
  'Data & Prompt Guardrails': 'Data Safety',
  'Telemetry & Kill-Switch': 'Monitoring & Controls',
};

export const ReportDashboard: React.FC<ReportDashboardProps> = ({
  answers,
  report,
  isAnalyzing,
  onReRunWithLLM,
  onEditIntake,
}) => {
  const [activeTab, setActiveTab] = useState<ResultTab>('whiteboard');
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [openExamples, setOpenExamples] = useState<Record<string, boolean>>({});

  const toggleStep = (id: string) => {
    setCheckedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleExample = (id: string) => {
    setOpenExamples((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = report.nextSteps.filter((s) => checkedSteps[s.id]).length;

  const scoreAccent =
    report.overallScore >= 75
      ? { ring: '#E11D48', pill: 'bg-rose-100 text-rose-800 ring-rose-200' }
      : report.overallScore >= 50
      ? { ring: '#D97706', pill: 'bg-amber-100 text-amber-900 ring-amber-200' }
      : { ring: '#059669', pill: 'bg-emerald-100 text-emerald-900 ring-emerald-200' };

  const legalBadge =
    report.legalOversight.status === 'required'
      ? {
          cls: 'bg-rose-600 text-white',
          short: 'Legal Review Needed',
          cardBorder: 'border-rose-200 bg-rose-50/50',
        }
      : report.legalOversight.status === 'recommended'
      ? {
          cls: 'bg-amber-500 text-white',
          short: 'Quick Legal Check Advised',
          cardBorder: 'border-amber-200 bg-amber-50/50',
        }
      : {
          cls: 'bg-emerald-600 text-white',
          short: 'No Legal Review Needed',
          cardBorder: 'border-emerald-200 bg-emerald-50/50',
        };

  const projectDisplay =
    answers.projectName.trim() ||
    `${answers.sourceSystem || 'Internal App'} → ${answers.targetSystem || 'Target System'}`;

  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (report.overallScore / 100) * circumference;

  const tabs: { id: ResultTab; label: string; icon: React.FC<{ className?: string }>; count?: number }[] = [
    { id: 'whiteboard', label: 'Whiteboard', icon: LayoutGrid },
    { id: 'dangers', label: 'What Could Go Wrong', icon: ShieldAlert, count: report.dangers.length },
    { id: 'legal', label: 'Legal Check', icon: Gavel },
    { id: 'playbook', label: 'Next Steps', icon: ListChecks, count: report.nextSteps.length },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Crisp Executive Summary Card */}
      <div className="flex flex-col justify-between gap-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-card lg:flex-row lg:items-center lg:px-7">
        <div className="flex items-start gap-4 sm:items-center">
          {/* Score Ring */}
          <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
            <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r={radius} stroke="#E2E8F0" strokeWidth="6" fill="transparent" />
              <circle
                cx="32"
                cy="32"
                r={radius}
                stroke={scoreAccent.ring}
                strokeWidth="6"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>
            <span className="absolute font-display text-lg font-extrabold text-slate-950">
              {report.overallScore}
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-xl font-extrabold text-slate-950">
                {projectDisplay}
              </h1>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 font-mono text-xs font-bold uppercase ring-1 ${scoreAccent.pill}`}
              >
                <Flame className="h-3.5 w-3.5" />
                {report.blastTier}
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('legal')}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-bold transition hover:opacity-90 ${legalBadge.cls}`}
              >
                <Gavel className="h-3.5 w-3.5" />
                {legalBadge.short}
              </button>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
              {report.executiveVerdict}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            disabled={isAnalyzing}
            onClick={onReRunWithLLM}
            title="Re-run evaluation"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
            <span>Re-run</span>
          </button>

          <button
            type="button"
            onClick={() => exportAssessmentToPdf(answers, report)}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800"
          >
            <Download className="h-4 w-4 text-rose-400" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* Clean Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-xs ${
                      active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* #1 Fix Pill */}
        <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-2.5 text-sm font-semibold text-rose-950">
          <Zap className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{report.topTakeaway}</span>
        </div>
      </div>

      {/* TAB 1: INTERACTIVE WHITEBOARD */}
      {activeTab === 'whiteboard' && (
        <ThreatWhiteboard
          nodesData={report.whiteboardNodes}
          edgesData={report.whiteboardEdges}
        />
      )}

      {/* TAB 2: WHAT COULD GO WRONG (Colorful Blast Chain Hero + Clean Risk Cards) */}
      {activeTab === 'dangers' && (
        <div className="space-y-6">
          {/* Prominent Colorful Escalation Blast Chain */}
          {report.attackChainSteps.length > 0 && (
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
              {/* Visual Heat Gradient Top Bar */}
              <div className="h-1.5 w-full bg-gradient-to-r from-sky-500 via-amber-500 to-rose-600" />
              <div className="p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                      <Flame className="h-4 w-4" />
                    </span>
                    <div>
                      <h2 className="font-display text-lg font-extrabold text-slate-950">
                        How a problem unfolds step by step
                      </h2>
                      <p className="text-xs font-medium text-slate-600">
                        Follow how risk escalates from initial request to real impact
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                  {report.attackChainSteps.map((stepText, idx) => {
                    const palettes = [
                      {
                        card: 'border-sky-200 bg-sky-50/80',
                        badge: 'bg-sky-600 text-white',
                        label: 'text-sky-800',
                        stage: 'Step 1 • Start',
                        arrow: 'text-sky-500',
                      },
                      {
                        card: 'border-amber-200 bg-amber-50/80',
                        badge: 'bg-amber-500 text-white',
                        label: 'text-amber-900',
                        stage: 'Step 2 • Spread',
                        arrow: 'text-amber-500',
                      },
                      {
                        card: 'border-orange-300 bg-orange-50/85',
                        badge: 'bg-orange-600 text-white',
                        label: 'text-orange-900',
                        stage: 'Step 3 • Exposure',
                        arrow: 'text-orange-500',
                      },
                      {
                        card: 'border-rose-300 bg-rose-50/90',
                        badge: 'bg-rose-600 text-white',
                        label: 'text-rose-900',
                        stage: 'Step 4 • Impact',
                        arrow: 'text-rose-500',
                      },
                    ];
                    const theme = palettes[Math.min(idx, palettes.length - 1)];
                    const isLast = idx === report.attackChainSteps.length - 1;

                    return (
                      <div key={idx} className="relative flex items-stretch">
                        <div
                          className={`flex w-full flex-col rounded-2xl border-2 p-4 shadow-sm ${theme.card}`}
                        >
                          <div className="mb-2.5 flex items-center gap-2">
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-extrabold shadow-sm ${theme.badge}`}
                            >
                              {idx + 1}
                            </span>
                            <span
                              className={`font-mono text-[11px] font-bold uppercase tracking-wide ${theme.label}`}
                            >
                              {theme.stage}
                            </span>
                          </div>
                          <p className="text-[15px] font-semibold leading-snug text-slate-900">
                            {stepText.replace(/^\d+\.\s*/, '')}
                          </p>
                        </div>

                        {!isLast && (
                          <div className="pointer-events-none absolute -right-3.5 top-1/2 z-10 hidden -translate-y-1/2 lg:flex">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white shadow-sm">
                              <ArrowRight className={`h-3.5 w-3.5 ${theme.arrow}`} />
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Clean Numbered Risk Cards */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {report.dangers.map((danger) => {
              const isOpen = Boolean(openExamples[danger.id]);
              const sevPill =
                danger.severity === 'critical'
                  ? 'bg-rose-600 text-white'
                  : danger.severity === 'high'
                  ? 'bg-orange-500 text-white'
                  : 'bg-amber-200 text-amber-950';

              return (
                <div
                  key={danger.id}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-card"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-3 py-0.5 font-mono text-[11px] font-bold uppercase ${sevPill}`}
                      >
                        {danger.severity}
                      </span>
                      <span className="text-xs font-semibold text-slate-600">
                        {danger.category}
                      </span>
                    </div>

                    <h3 className="mt-3.5 font-display text-lg font-bold leading-snug text-slate-950">
                      {danger.title}
                    </h3>

                    <p className="mt-2.5 text-[15px] leading-relaxed text-slate-800">
                      {danger.whyDangerous}
                    </p>
                  </div>

                  {/* Clean Expandable Example Toggle so screen stays airy */}
                  <div className="mt-5 border-t border-slate-100 pt-3.5">
                    <button
                      type="button"
                      onClick={() => toggleExample(danger.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 hover:text-rose-900"
                    >
                      <span>{isOpen ? 'Hide real-world example' : 'See real-world example'}</span>
                      {isOpen ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="mt-2.5 rounded-2xl border border-rose-200/80 bg-rose-50/70 p-3.5 text-sm leading-relaxed text-slate-900">
                        {danger.realisticExploitStory}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: LEGAL CHECK */}
      {activeTab === 'legal' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className={`rounded-3xl border-2 p-7 shadow-card lg:col-span-5 ${legalBadge.cardBorder}`}>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold ${legalBadge.cls}`}
            >
              <Gavel className="h-4 w-4" />
              {legalBadge.short}
            </span>
            <h2 className="mt-4 font-display text-xl font-extrabold leading-snug text-slate-950">
              {report.legalOversight.headline}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-800">
              {report.legalOversight.rationale}
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {report.legalOversight.triggeredDomains.map((dom) => (
                <span
                  key={dom}
                  className="rounded-full border border-slate-300 bg-white px-3.5 py-1 text-xs font-bold text-slate-800"
                >
                  {dom}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-7 shadow-card lg:col-span-7">
            <div>
              <h3 className="font-display text-base font-extrabold text-slate-950">
                Questions to ask Legal
              </h3>
              <ul className="mt-3 space-y-2.5">
                {report.legalOversight.questionsForCounsel.map((q) => (
                  <li
                    key={q}
                    className="rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3.5 text-sm font-medium leading-relaxed text-slate-900"
                  >
                    {q}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-base font-extrabold text-slate-950">
                Documents to get signed off
              </h3>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {report.legalOversight.requiredArtifacts.map((art) => (
                  <span
                    key={art}
                    className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/80 px-3.5 py-2 text-sm font-semibold text-indigo-950"
                  >
                    <FileCheck2 className="h-4 w-4 text-indigo-600" />
                    {art}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: NEXT STEPS & HOW TO MAKE IT SAFE */}
      {activeTab === 'playbook' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: How to Build It Safely */}
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-card lg:col-span-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-slate-950">
                How to make it safe
              </h3>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                {report.bestPractices.length} Guidelines
              </span>
            </div>

            <div className="space-y-3">
              {report.bestPractices.map((bp) => (
                <div
                  key={bp.id}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-600">
                      {FRIENDLY_PILLAR_LABELS[bp.pillar] || bp.pillar}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        bp.priority === 'must-have'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-sky-100 text-sky-900'
                      }`}
                    >
                      {bp.priority === 'must-have' ? 'Must Do' : 'Good to Have'}
                    </span>
                  </div>
                  <div className="mt-1.5 font-display text-base font-bold text-slate-950">
                    {bp.title}
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-800">{bp.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Interactive Next Steps */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-card lg:col-span-6">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-lg font-extrabold text-slate-950">
                  Your checklist
                </h3>
                <span className="rounded-full bg-slate-100 px-3 py-1 font-mono text-xs font-bold text-slate-800">
                  {completedCount} / {report.nextSteps.length} Done
                </span>
              </div>

              <div className="space-y-3">
                {report.nextSteps.map((step) => {
                  const done = Boolean(checkedSteps[step.id]);
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => toggleStep(step.id)}
                      className={`flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition ${
                        done
                          ? 'border-emerald-200 bg-emerald-50/50 opacity-80'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {done ? (
                          <CheckSquare className="h-5 w-5 text-emerald-600" />
                        ) : (
                          <Square className="h-5 w-5 text-slate-500" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-800">
                            {step.phase}
                          </span>
                          <span className="text-xs font-semibold text-slate-600">
                            {step.owner}
                          </span>
                        </div>
                        <p
                          className={`mt-1.5 text-sm font-semibold leading-snug ${
                            done ? 'line-through text-slate-500' : 'text-slate-900'
                          }`}
                        >
                          {step.action}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={onEditIntake}
                className="text-sm font-semibold text-slate-600 hover:text-slate-950"
              >
                ← Edit Answers
              </button>
              <button
                type="button"
                onClick={() => exportAssessmentToPdf(answers, report)}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-orange-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:brightness-105"
              >
                <Download className="h-4 w-4" />
                <span>Download PDF Report</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
