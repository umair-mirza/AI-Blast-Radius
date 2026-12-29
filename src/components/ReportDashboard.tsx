import React, { useState } from 'react';
import {
  CheckSquare,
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

export const ReportDashboard: React.FC<ReportDashboardProps> = ({
  answers,
  report,
  isAnalyzing,
  onReRunWithLLM,
  onEditIntake,
}) => {
  const [activeTab, setActiveTab] = useState<ResultTab>('whiteboard');
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  const toggleStep = (id: string) => {
    setCheckedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = report.nextSteps.filter((s) => checkedSteps[s.id]).length;

  const scoreAccent =
    report.overallScore >= 75
      ? { ring: '#E11D48', pill: 'bg-rose-50 text-rose-700 ring-rose-200' }
      : report.overallScore >= 50
      ? { ring: '#D97706', pill: 'bg-amber-50 text-amber-800 ring-amber-200' }
      : { ring: '#059669', pill: 'bg-emerald-50 text-emerald-700 ring-emerald-200' };

  const legalBadge =
    report.legalOversight.status === 'required'
      ? {
          cls: 'bg-rose-600 text-white',
          short: 'Legal Review Required',
          cardBorder: 'border-rose-200 bg-rose-50/40',
        }
      : report.legalOversight.status === 'recommended'
      ? {
          cls: 'bg-amber-500 text-white',
          short: 'Legal Check Recommended',
          cardBorder: 'border-amber-200 bg-amber-50/40',
        }
      : {
          cls: 'bg-emerald-600 text-white',
          short: 'No Legal Review Needed',
          cardBorder: 'border-emerald-200 bg-emerald-50/40',
        };

  const projectDisplay =
    answers.projectName.trim() ||
    `${answers.sourceSystem || 'Internal App'} → ${answers.targetSystem || 'Target'}`;

  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (report.overallScore / 100) * circumference;

  const tabs: { id: ResultTab; label: string; icon: React.FC<{ className?: string }>; count?: number }[] = [
    { id: 'whiteboard', label: 'Whiteboard', icon: LayoutGrid },
    { id: 'dangers', label: 'Risks & Exploits', icon: ShieldAlert, count: report.dangers.length },
    { id: 'legal', label: 'Legal Verdict', icon: Gavel },
    { id: 'playbook', label: 'Playbook & Steps', icon: ListChecks, count: report.nextSteps.length },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      {/* Compact Executive Header Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200/90 bg-white p-4 shadow-card lg:flex-row lg:items-center lg:px-6">
        <div className="flex items-center gap-4">
          {/* Compact Radial Score Ring */}
          <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
            <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r={radius} stroke="#F1F5F9" strokeWidth="6" fill="transparent" />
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
            <span className="absolute font-display text-base font-extrabold text-slate-900">
              {report.overallScore}
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate font-display text-lg font-extrabold text-slate-900">
                {projectDisplay}
              </h1>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ring-1 ${scoreAccent.pill}`}
              >
                <Flame className="h-3 w-3" />
                {report.blastTier}
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('legal')}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${legalBadge.cls}`}
              >
                <Gavel className="h-3 w-3" />
                {legalBadge.short}
              </button>
            </div>
            <p className="mt-1 line-clamp-2 text-xs text-slate-600">{report.executiveVerdict}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            disabled={isAnalyzing}
            onClick={onReRunWithLLM}
            title="Re-run evaluation"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Re-run</span>
          </button>

          <button
            type="button"
            onClick={() => exportAssessmentToPdf(answers, report)}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5 text-rose-400" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* Segmented Workspace Tabs + Priority Fix Callout */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-slate-200/90 bg-white p-1 shadow-sm">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                      active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 rounded-2xl border border-rose-200/80 bg-rose-50/70 px-3.5 py-2 text-xs text-rose-950">
          <Zap className="h-3.5 w-3.5 shrink-0 text-rose-600" />
          <span className="line-clamp-1 font-medium">{report.topTakeaway}</span>
        </div>
      </div>

      {/* TAB 1: INTERACTIVE WHITEBOARD */}
      {activeTab === 'whiteboard' && (
        <ThreatWhiteboard
          nodesData={report.whiteboardNodes}
          edgesData={report.whiteboardEdges}
        />
      )}

      {/* TAB 2: DANGERS & EXPLOIT PATH */}
      {activeTab === 'dangers' && (
        <div className="space-y-5">
          {/* Compact Horizontal Attack Chain Strip */}
          {report.attackChainSteps.length > 0 && (
            <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-card">
              <div className="mb-3 font-mono text-[10px] font-bold uppercase tracking-wider text-rose-600">
                Blast Chain Sequence
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {report.attackChainSteps.map((stepText, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5 text-xs leading-relaxed text-slate-700"
                  >
                    {stepText}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2-Column Danger Cards */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {report.dangers.map((danger) => {
              const sevPill =
                danger.severity === 'critical'
                  ? 'bg-rose-600 text-white'
                  : danger.severity === 'high'
                  ? 'bg-orange-500 text-white'
                  : 'bg-amber-100 text-amber-900';

              return (
                <div
                  key={danger.id}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-5 shadow-card"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${sevPill}`}
                      >
                        {danger.severity}
                      </span>
                      <span className="truncate font-mono text-[10px] font-semibold text-slate-400">
                        {danger.category}
                      </span>
                    </div>
                    <h3 className="mt-2.5 font-display text-sm font-bold text-slate-900">
                      {danger.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {danger.whyDangerous}
                    </p>
                  </div>

                  <div className="mt-4 rounded-2xl border border-rose-100 bg-rose-50/50 p-3 text-xs leading-relaxed text-slate-700">
                    <span className="font-mono text-[10px] font-bold uppercase text-rose-700">
                      Exploit:{' '}
                    </span>
                    {danger.realisticExploitStory}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: LEGAL & PRIVACY OVERSIGHT */}
      {activeTab === 'legal' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className={`rounded-3xl border-2 p-6 shadow-card lg:col-span-5 ${legalBadge.cardBorder}`}>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase ${legalBadge.cls}`}
            >
              <Gavel className="h-3.5 w-3.5" />
              {legalBadge.short}
            </span>
            <h2 className="mt-3 font-display text-lg font-extrabold text-slate-900">
              {report.legalOversight.headline}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">
              {report.legalOversight.rationale}
            </p>

            <div className="mt-5 flex flex-wrap gap-1.5">
              {report.legalOversight.triggeredDomains.map((dom) => (
                <span
                  key={dom}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-700"
                >
                  {dom}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-4 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-card lg:col-span-7">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Ask Legal / Privacy Counsel
              </div>
              <ul className="mt-2.5 space-y-2.5">
                {report.legalOversight.questionsForCounsel.map((q) => (
                  <li
                    key={q}
                    className="rounded-2xl border border-slate-100 bg-slate-50/70 px-4 py-3 text-xs leading-relaxed text-slate-800"
                  >
                    {q}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Required Sign-Off Artifacts
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {report.legalOversight.requiredArtifacts.map((art) => (
                  <span
                    key={art}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-100 bg-indigo-50/60 px-3 py-1.5 text-xs font-semibold text-indigo-900"
                  >
                    <FileCheck2 className="h-3.5 w-3.5 text-indigo-600" />
                    {art}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: PLAYBOOK & INTERACTIVE NEXT STEPS */}
      {activeTab === 'playbook' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left: Security Guardrails */}
          <div className="space-y-3 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-card lg:col-span-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-extrabold text-slate-900">
                Best Practices
              </h3>
              <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                {report.bestPractices.length} Controls
              </span>
            </div>

            <div className="space-y-2.5">
              {report.bestPractices.map((bp) => (
                <div
                  key={bp.id}
                  className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold text-slate-500">
                      {bp.pillar}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-bold uppercase ${
                        bp.priority === 'must-have'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-sky-100 text-sky-800'
                      }`}
                    >
                      {bp.priority}
                    </span>
                  </div>
                  <div className="mt-1 font-display text-xs font-bold text-slate-900">
                    {bp.title}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{bp.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Interactive Next Steps */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-6 shadow-card lg:col-span-6">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-display text-sm font-extrabold text-slate-900">
                  Next Steps Checklist
                </h3>
                <span className="font-mono text-[11px] font-bold text-slate-500">
                  {completedCount}/{report.nextSteps.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {report.nextSteps.map((step) => {
                  const done = Boolean(checkedSteps[step.id]);
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => toggleStep(step.id)}
                      className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                        done
                          ? 'border-emerald-200 bg-emerald-50/40 opacity-75'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {done ? (
                          <CheckSquare className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <Square className="h-4 w-4 text-slate-400" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-slate-700">
                            {step.phase}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">
                            {step.owner}
                          </span>
                        </div>
                        <p
                          className={`mt-1 text-xs font-medium leading-snug ${
                            done ? 'line-through text-slate-400' : 'text-slate-800'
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

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={onEditIntake}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900"
              >
                ← Edit Intake
              </button>
              <button
                type="button"
                onClick={() => exportAssessmentToPdf(answers, report)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-orange-500 px-4 py-2 text-xs font-bold text-white shadow-sm hover:brightness-105"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download PDF Report</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
