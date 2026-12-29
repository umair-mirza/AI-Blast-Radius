import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  Cpu,
  Database,
  FileLock2,
  FolderKanban,
  Globe,
  HeartPulse,
  KeyRound,
  Landmark,
  Layers,
  Network,
  Palette,
  PlugZap,
  ServerCog,
  ShieldAlert,
  Sparkles,
  UserCheck,
  Users,
  Wand2,
} from 'lucide-react';
import {
  ActionCapability,
  AuthMechanism,
  HumanOversight,
  IntakeAnswers,
  IntegrationArchetype,
  LLMConfig,
  ModelHosting,
  NetworkBoundary,
  UserAudience,
} from '../types';
import { DATA_CATEGORY_OPTIONS, SCENARIO_PRESETS } from '../data/presets';
import { LiveBlastPreview } from './LiveBlastPreview';

interface IntakeWizardProps {
  answers: IntakeAnswers;
  onChange: (next: IntakeAnswers) => void;
  onSubmit: () => void;
  isAnalyzing: boolean;
  llmConfig: LLMConfig;
  errorMessage: string | null;
}

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Globe,
  FolderKanban,
  Users,
  UserCheck,
  Landmark,
  KeyRound,
  Palette,
  HeartPulse,
};

const PRESET_SHORT_LABELS: Record<string, string> = {
  'saas-knowledge-assistant': 'SaaS Knowledge AI',
  'custom-mcp-billing': 'Custom Billing MCP',
  'adobe-external-mcp': 'Adobe MCP',
  'autonomous-support-triage': 'Email & Jira Bot',
};

export const IntakeWizard: React.FC<IntakeWizardProps> = ({
  answers,
  onChange,
  onSubmit,
  isAnalyzing,
  llmConfig,
  errorMessage,
}) => {
  const [step, setStep] = useState<number>(0);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  const updateField = <K extends keyof IntakeAnswers>(key: K, value: IntakeAnswers[K]) => {
    setActivePresetId(null);
    onChange({ ...answers, [key]: value });
  };

  const toggleDataCategory = (catId: string) => {
    setActivePresetId(null);
    const exists = answers.dataCategories.includes(catId);
    const next = exists
      ? answers.dataCategories.filter((c) => c !== catId)
      : [...answers.dataCategories, catId];
    onChange({ ...answers, dataCategories: next.length ? next : ['Public / Marketing Docs'] });
  };

  const handleLoadPreset = (presetId: string) => {
    const found = SCENARIO_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setActivePresetId(presetId);
    onChange({ ...found.answers });
  };

  const liveHeatScore = useMemo(() => {
    let score = 16;
    if (answers.capabilities === 'read-write') score += 16;
    if (answers.capabilities === 'admin-destructive') score += 30;
    if (answers.authMechanism === 'shared-service-account') score += 18;
    if (answers.authMechanism === 'static-api-key') score += 16;
    if (answers.authMechanism === 'no-auth-local') score += 12;
    if (answers.humanOversight === 'selective-hitl') score += 10;
    if (answers.humanOversight === 'fully-autonomous') score += 22;
    if (answers.modelHosting === 'public-llm') score += 18;
    if (answers.modelHosting === 'vendor-embedded') score += 9;
    if (answers.untrustedInputExposure) score += 15;
    if (answers.dataCategories.some((d) => d.includes('Regulated') || d.includes('Secrets'))) {
      score += 18;
    } else if (answers.dataCategories.some((d) => d.includes('PII') || d.includes('Financial'))) {
      score += 12;
    }
    return Math.min(98, Math.max(12, score));
  }, [answers]);

  const hasApiKey = Boolean(llmConfig.apiKey.trim());

  const steps = [
    { id: 0, label: 'Blueprint' },
    { id: 1, label: 'Access' },
    { id: 2, label: 'Data' },
    { id: 3, label: 'AI & Legal' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Compact Studio Top Strip: Title + 1-Click Preset Chips */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-3">
          <h1 className="font-display text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            Map your integration
          </h1>
          <span className="hidden text-xs text-slate-400 sm:inline">
            4 quick steps → threat whiteboard, legal verdict &amp; PDF
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">
            <Wand2 className="h-3 w-3 text-rose-500" />
            Presets:
          </span>
          {SCENARIO_PRESETS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleLoadPreset(preset.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {PRESET_SHORT_LABELS[preset.id] || preset.badge}
              </button>
            );
          })}
        </div>
      </div>

      {/* Alerts (only shown if missing key or error) */}
      {!hasApiKey && (
        <div className="mb-5 flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs text-amber-950">
          <KeyRound className="h-4 w-4 shrink-0 text-amber-600" />
          <span>
            Add <code className="font-mono font-bold">VITE_LLM_API_KEY</code> in{' '}
            <code className="font-mono font-bold">.env</code> and restart{' '}
            <code className="font-mono font-bold">npm run dev</code> to run AI evaluations.
          </span>
        </div>
      )}

      {errorMessage && (
        <div className="mb-5 flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-900">
          <ShieldAlert className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main Split-Screen Interactive Studio */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* LEFT: Live Animated Blast Preview Canvas */}
        <div className="lg:col-span-5">
          <LiveBlastPreview answers={answers} heatScore={liveHeatScore} />
        </div>

        {/* RIGHT: Clean, Spacious, Low-Text Interactive Card Deck */}
        <div className="flex flex-col justify-between overflow-visible rounded-3xl border border-slate-200/90 bg-white shadow-card lg:col-span-7">
          {/* Clean Non-Truncating Pill Stepper */}
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div className="flex items-center gap-1.5">
              {steps.map((s) => {
                const isCurrent = step === s.id;
                const isDone = s.id < step;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStep(s.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                      isCurrent
                        ? 'bg-slate-900 text-white shadow-sm'
                        : isDone
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                    }`}
                  >
                    {isDone ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <span className="font-mono text-[10px] opacity-70">{s.id + 1}</span>
                    )}
                    <span>{s.label}</span>
                  </button>
                );
              })}
            </div>

            <span className="font-mono text-[11px] font-semibold text-slate-400">
              {step + 1} / 4
            </span>
          </div>

          {/* Step Content */}
          <div className="flex-1 p-6">
            {/* STEP 0: BLUEPRINT */}
            {step === 0 && (
              <div className="space-y-5">
                <div>
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">Integration Type</span>
                    <span className="text-[11px] text-slate-400">Hover for examples</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {(
                      [
                        {
                          id: 'saas-connector',
                          label: 'SaaS Integration',
                          icon: Layers,
                          examples: 'e.g., SharePoint, Google Drive, Salesforce, Slack, ServiceNow',
                        },
                        {
                          id: 'custom-mcp',
                          label: 'Custom MCP Server',
                          icon: ServerCog,
                          examples: 'e.g., Internal REST APIs, Postgres/SQL DBs, billing or ERP tools',
                        },
                        {
                          id: 'external-mcp',
                          label: '3rd-Party MCP',
                          icon: PlugZap,
                          examples: 'e.g., Adobe, GitHub, Figma, Notion, or Linear MCP servers',
                        },
                        {
                          id: 'rag-pipeline',
                          label: 'RAG / Vector Sync',
                          icon: Database,
                          examples: 'e.g., Indexing wikis, Confluence, or PDFs for AI search & Q&A',
                        },
                        {
                          id: 'autonomous-agent',
                          label: 'Autonomous Agent',
                          icon: Bot,
                          examples: 'e.g., Bots triggered by emails, Jira tickets, or webhooks',
                        },
                      ] as {
                        id: IntegrationArchetype;
                        label: string;
                        icon: React.FC<{ className?: string }>;
                        examples: string;
                      }[]
                    ).map((item) => {
                      const Icon = item.icon;
                      const active = answers.archetype === item.id;
                      return (
                        <div key={item.id} className="group relative">
                          <button
                            type="button"
                            onClick={() => updateField('archetype', item.id)}
                            className={`flex w-full items-center gap-2.5 rounded-2xl border px-3.5 py-3 text-left transition ${
                              active
                                ? 'border-rose-500 bg-rose-50/70 text-slate-900 ring-2 ring-rose-500/15'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            <div
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                                active ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              <Icon className="h-3.5 w-3.5" />
                            </div>
                            <span className="text-xs font-bold leading-tight">{item.label}</span>
                          </button>

                          {/* Hover Tooltip with Examples */}
                          <div className="pointer-events-none invisible absolute bottom-full left-1/2 z-30 mb-2 w-56 -translate-x-1/2 translate-y-1 rounded-xl bg-slate-900 px-3 py-2 text-[11px] leading-snug text-slate-100 opacity-0 shadow-xl transition-all duration-150 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                            <div className="font-mono text-[9px] font-bold uppercase tracking-wider text-rose-400">
                              Examples
                            </div>
                            <div className="mt-0.5 text-slate-200">{item.examples}</div>
                            <div className="absolute left-1/2 top-full -translate-x-1/2 border-4 border-transparent border-t-slate-900" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-500">
                      Source App / Client
                    </label>
                    <input
                      type="text"
                      value={answers.sourceSystem}
                      onChange={(e) => updateField('sourceSystem', e.target.value)}
                      placeholder="e.g., Internal HR App, Claude Desktop"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-500">
                      Target System / MCP
                    </label>
                    <input
                      type="text"
                      value={answers.targetSystem}
                      onChange={(e) => updateField('targetSystem', e.target.value)}
                      placeholder="e.g., Cloud Drive, Adobe MCP, Postgres"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-500">
                      Project Name
                    </label>
                    <input
                      type="text"
                      value={answers.projectName}
                      onChange={(e) => updateField('projectName', e.target.value)}
                      placeholder="e.g., Internal Knowledge Copilot"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-500">
                      Team (Optional)
                    </label>
                    <input
                      type="text"
                      value={answers.requesterTeam}
                      onChange={(e) => updateField('requesterTeam', e.target.value)}
                      placeholder="e.g., Marketing, Engineering, IT"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-slate-500">
                    What should it do? (1–2 sentences)
                  </label>
                  <textarea
                    rows={2}
                    value={answers.useCaseSummary}
                    onChange={(e) => updateField('useCaseSummary', e.target.value)}
                    placeholder="e.g., Let employees search internal docs and draft summary pages."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* STEP 1: ACCESS & AGENCY */}
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <div className="mb-2 text-xs font-bold text-slate-700">Action Power</div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {(
                      [
                        { id: 'read-only', title: 'Read Only', hint: 'Search & fetch' },
                        { id: 'read-write', title: 'Read + Write', hint: 'Create & edit' },
                        { id: 'admin-destructive', title: 'Admin / Exec', hint: 'Delete, SQL, pay' },
                      ] as { id: ActionCapability; title: string; hint: string }[]
                    ).map((opt) => {
                      const active = answers.capabilities === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updateField('capabilities', opt.id)}
                          className={`rounded-2xl border p-3.5 text-left transition ${
                            active
                              ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <div className="font-display text-xs font-bold">{opt.title}</div>
                          <div
                            className={`mt-0.5 text-[11px] ${
                              active ? 'text-slate-300' : 'text-slate-400'
                            }`}
                          >
                            {opt.hint}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="mb-2 text-xs font-bold text-slate-700">Authentication Model</div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(
                      [
                        { id: 'user-oauth', title: 'Per-User OAuth (OBO)', hint: 'Inherits user ACLs' },
                        { id: 'shared-service-account', title: 'Shared Service Account', hint: 'Single backend token' },
                        { id: 'static-api-key', title: 'Static API Key / PAT', hint: 'Long-lived secret' },
                        { id: 'no-auth-local', title: 'No Auth / Local Trust', hint: 'Network-only boundary' },
                      ] as { id: AuthMechanism; title: string; hint: string }[]
                    ).map((opt) => {
                      const active = answers.authMechanism === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updateField('authMechanism', opt.id)}
                          className={`rounded-2xl border p-3.5 text-left transition ${
                            active
                              ? 'border-rose-500 bg-rose-50/70 ring-2 ring-rose-500/15'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <div className="font-display text-xs font-bold text-slate-900">
                            {opt.title}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-500">{opt.hint}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="mb-2 text-xs font-bold text-slate-700">Human Approval</div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {(
                      [
                        { id: 'strict-hitl', title: 'Every Action', hint: 'Manual click' },
                        { id: 'selective-hitl', title: 'Writes Only', hint: 'Auto-read' },
                        { id: 'fully-autonomous', title: 'Autonomous', hint: 'Unattended' },
                      ] as { id: HumanOversight; title: string; hint: string }[]
                    ).map((opt) => {
                      const active = answers.humanOversight === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updateField('humanOversight', opt.id)}
                          className={`rounded-2xl border p-3 text-left transition ${
                            active
                              ? 'border-slate-900 bg-slate-900 text-white'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <div className="font-display text-xs font-bold">{opt.title}</div>
                          <div
                            className={`mt-0.5 text-[11px] ${
                              active ? 'text-slate-300' : 'text-slate-400'
                            }`}
                          >
                            {opt.hint}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: DATA */}
            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <div className="mb-2 text-xs font-bold text-slate-700">
                    Data Touched (Select all that apply)
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {DATA_CATEGORY_OPTIONS.map((cat) => {
                      const Icon = ICON_MAP[cat.icon] || FileLock2;
                      const selected = answers.dataCategories.includes(cat.id);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => toggleDataCategory(cat.id)}
                          className={`flex items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition ${
                            selected
                              ? 'border-rose-500 bg-rose-50/70 ring-2 ring-rose-500/15'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <div
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                              selected ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </div>
                          <span className="truncate text-xs font-bold text-slate-900">
                            {cat.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <div className="mb-2 text-xs font-bold text-slate-700">Audience</div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'single-team', label: '1 Team' },
                          { id: 'org-wide', label: 'Org-Wide' },
                          { id: 'external-customers', label: 'External' },
                        ] as { id: UserAudience; label: string }[]
                      ).map((aud) => (
                        <button
                          key={aud.id}
                          type="button"
                          onClick={() => updateField('audience', aud.id)}
                          className={`rounded-xl border py-2 text-xs font-bold transition ${
                            answers.audience === aud.id
                              ? 'border-slate-900 bg-slate-900 text-white'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          {aud.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 text-xs font-bold text-slate-700">Untrusted Content</div>
                    <button
                      type="button"
                      onClick={() =>
                        updateField('untrustedInputExposure', !answers.untrustedInputExposure)
                      }
                      className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                        answers.untrustedInputExposure
                          ? 'border-amber-400 bg-amber-50 text-amber-900'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <span>Reads external emails / PDFs?</span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                          answers.untrustedInputExposure
                            ? 'bg-amber-500 text-white'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {answers.untrustedInputExposure ? 'YES' : 'NO'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: AI & LEGAL */}
            {step === 3 && (
              <div className="space-y-5">
                <div>
                  <div className="mb-2 text-xs font-bold text-slate-700">Where does the LLM run?</div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(
                      [
                        { id: 'enterprise-zdr', title: 'Enterprise ZDR', hint: 'No training', icon: Cpu },
                        { id: 'public-llm', title: 'Public API / App', hint: 'Standard terms', icon: Globe },
                        { id: 'private-vpc', title: 'Private VPC', hint: 'Self-hosted', icon: ServerCog },
                        { id: 'vendor-embedded', title: 'Vendor SaaS AI', hint: '3rd-party model', icon: Network },
                      ] as {
                        id: ModelHosting;
                        title: string;
                        hint: string;
                        icon: React.FC<{ className?: string }>;
                      }[]
                    ).map((m) => {
                      const Icon = m.icon;
                      const active = answers.modelHosting === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => updateField('modelHosting', m.id)}
                          className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition ${
                            active
                              ? 'border-rose-500 bg-rose-50/70 ring-2 ring-rose-500/15'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                              active ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="font-display text-xs font-bold text-slate-900">
                              {m.title}
                            </div>
                            <div className="text-[11px] text-slate-500">{m.hint}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="mb-2 text-xs font-bold text-slate-700">Connector Runtime</div>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'local-desktop', title: 'Local Laptop' },
                        { id: 'internal-vpc', title: 'Internal VPC' },
                        { id: 'cloud-bridge', title: 'Cloud / SaaS' },
                      ] as { id: NetworkBoundary; title: string }[]
                    ).map((net) => (
                      <button
                        key={net.id}
                        type="button"
                        onClick={() => updateField('networkBoundary', net.id)}
                        className={`rounded-xl border py-2.5 text-xs font-bold transition ${
                          answers.networkBoundary === net.id
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {net.title}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => updateField('crossBorderOrEU', !answers.crossBorderOrEU)}
                    className={`flex items-center justify-between rounded-2xl border px-3.5 py-3 text-left text-xs font-bold transition ${
                      answers.crossBorderOrEU
                        ? 'border-indigo-400 bg-indigo-50 text-indigo-950'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <span>EU / GDPR Data?</span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                        answers.crossBorderOrEU
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {answers.crossBorderOrEU ? 'YES' : 'NO'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      updateField('thirdPartyVendorInvolved', !answers.thirdPartyVendorInvolved)
                    }
                    className={`flex items-center justify-between rounded-2xl border px-3.5 py-3 text-left text-xs font-bold transition ${
                      answers.thirdPartyVendorInvolved
                        ? 'border-amber-400 bg-amber-50 text-amber-950'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <span>3rd-Party Vendor?</span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                        answers.thirdPartyVendorInvolved
                          ? 'bg-amber-500 text-white'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {answers.thirdPartyVendorInvolved ? 'YES' : 'NO'}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Crisp Footer Actions */}
          <div className="flex items-center justify-between rounded-b-3xl border-t border-slate-100 bg-slate-50/50 px-6 py-4">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              {step < 3 ? (
                <button
                  type="button"
                  onClick={() => setStep(step + 1)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800"
                >
                  <span>Next</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isAnalyzing || !hasApiKey}
                  onClick={onSubmit}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-orange-500 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{isAnalyzing ? 'Evaluating...' : 'Map Blast Radius'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
