import React from 'react';
import {
  Bot,
  Database,
  Lock,
  PlugZap,
  ShieldAlert,
  ShieldCheck,
  Unlock,
  Users,
} from 'lucide-react';
import { IntakeAnswers } from '../types';

interface LiveBlastPreviewProps {
  answers: IntakeAnswers;
  heatScore: number;
}

export const LiveBlastPreview: React.FC<LiveBlastPreviewProps> = ({
  answers,
  heatScore,
}) => {
  const isCritical = heatScore >= 72;
  const isModerate = heatScore >= 45 && heatScore < 72;

  const ringStroke = isCritical ? '#F43F5E' : isModerate ? '#F59E0B' : '#10B981';
  const ringFill = isCritical
    ? 'rgba(244, 63, 94, 0.08)'
    : isModerate
    ? 'rgba(245, 158, 11, 0.09)'
    : 'rgba(16, 185, 129, 0.08)';
  const tierLabel = isCritical
    ? 'High Blast Zone'
    : isModerate
    ? 'Medium Blast'
    : 'Contained';

  const sourceLabel = answers.sourceSystem.trim() || 'Internal App / Client';
  const targetLabel = answers.targetSystem.trim() || 'Target System';

  const bridgeTag =
    answers.archetype === 'custom-mcp'
      ? 'Custom MCP'
      : answers.archetype === 'external-mcp'
      ? '3rd-Party MCP'
      : answers.archetype === 'rag-pipeline'
      ? 'Vector RAG'
      : answers.archetype === 'autonomous-agent'
      ? 'Auto Agent'
      : 'SaaS Bridge';

  const authShort: Record<IntakeAnswers['authMechanism'], string> = {
    'user-oauth': 'User OAuth',
    'shared-service-account': 'Shared Token',
    'static-api-key': 'Static Key',
    'no-auth-local': 'No Auth',
  };

  const capShort: Record<IntakeAnswers['capabilities'], string> = {
    'read-only': 'Read',
    'read-write': 'Read + Write',
    'admin-destructive': 'Admin / Exec',
  };

  const isAuthRisky = answers.authMechanism !== 'user-oauth';
  const isWriteRisky = answers.capabilities !== 'read-only';

  // Dynamic visual radius for the concentric blast rings
  const innerRadius = 36 + Math.round((heatScore / 100) * 18);
  const outerRadius = 56 + Math.round((heatScore / 100) * 38);

  return (
    <div className="studio-dot-grid relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 p-5 shadow-card">
      {/* Top Preview Strip */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: ringStroke }}
          />
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Live Blueprint
          </span>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px] font-bold ${
            isCritical
              ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
              : isModerate
              ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
          }`}
        >
          <span>{tierLabel}</span>
          <span className="opacity-60">•</span>
          <span>{heatScore}</span>
        </span>
      </div>

      {/* Interactive Vertical Visual Flow + Animated Blast Rings */}
      <div className="relative my-4 flex flex-1 flex-col items-center justify-center py-2">
        {/* Background Animated Blast Radar Centered on Bridge/Target */}
        <svg
          viewBox="0 0 320 320"
          className="pointer-events-none absolute inset-0 m-auto h-full w-full max-w-[320px] opacity-90"
          aria-hidden="true"
        >
          <circle
            cx="160"
            cy="210"
            r={outerRadius}
            fill={ringFill}
            stroke={ringStroke}
            strokeWidth="1.2"
            strokeDasharray="4 4"
            className="blast-ripple"
          />
          <circle
            cx="160"
            cy="210"
            r={innerRadius}
            fill={ringFill}
            stroke={ringStroke}
            strokeWidth="1.5"
            className="blast-ripple-delayed"
          />
        </svg>

        {/* Node 1: Initiator */}
        <div className="relative z-10 flex w-full max-w-[260px] items-center gap-3 rounded-2xl border border-slate-200/90 bg-white/95 px-3.5 py-2.5 shadow-sm backdrop-blur-sm">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <Users className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-bold text-slate-900">{sourceLabel}</div>
            <div className="text-[10px] font-medium text-slate-400">
              {answers.audience === 'external-customers'
                ? 'External Users'
                : answers.audience === 'org-wide'
                ? 'All Employees'
                : 'Single Team'}
            </div>
          </div>
          <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
            {answers.humanOversight === 'strict-hitl'
              ? 'HITL'
              : answers.humanOversight === 'selective-hitl'
              ? 'Hybrid'
              : 'Auto'}
          </span>
        </div>

        {/* Connector Line */}
        <div className="relative z-10 flex h-6 items-center justify-center">
          <div className="h-full w-0.5 bg-slate-300" />
        </div>

        {/* Node 2: AI Runtime + Bridge */}
        <div
          className={`relative z-10 flex w-full max-w-[260px] items-center gap-3 rounded-2xl border-2 bg-white/95 px-3.5 py-2.5 shadow-sm backdrop-blur-sm transition-colors ${
            isAuthRisky ? 'border-rose-300' : 'border-sky-200'
          }`}
        >
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white ${
              isAuthRisky ? 'bg-rose-600' : 'bg-slate-900'
            }`}
          >
            {answers.archetype.includes('mcp') ? (
              <PlugZap className="h-4 w-4" />
            ) : (
              <Bot className="h-4 w-4" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-bold text-slate-900">{bridgeTag}</div>
            <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-500">
              {isAuthRisky ? (
                <Unlock className="h-3 w-3 text-rose-500" />
              ) : (
                <Lock className="h-3 w-3 text-emerald-600" />
              )}
              <span className={isAuthRisky ? 'text-rose-600' : 'text-emerald-700'}>
                {authShort[answers.authMechanism]}
              </span>
            </div>
          </div>
          <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
            {answers.modelHosting === 'public-llm'
              ? 'Public AI'
              : answers.modelHosting === 'private-vpc'
              ? 'VPC AI'
              : answers.modelHosting === 'vendor-embedded'
              ? 'SaaS AI'
              : 'ZDR AI'}
          </span>
        </div>

        {/* Connector Line with Capability Pill */}
        <div className="relative z-10 flex h-8 items-center justify-center">
          <div
            className={`h-full w-0.5 ${isWriteRisky ? 'bg-rose-400' : 'bg-emerald-400'}`}
          />
          <span
            className={`absolute rounded-full border px-2 py-0.5 font-mono text-[9px] font-bold ${
              isWriteRisky
                ? 'border-rose-200 bg-rose-50 text-rose-700'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
            }`}
          >
            {capShort[answers.capabilities]}
          </span>
        </div>

        {/* Node 3: Target Crown Jewels */}
        <div
          className={`relative z-10 flex w-full max-w-[260px] items-center gap-3 rounded-2xl border-2 bg-white/95 px-3.5 py-2.5 shadow-md backdrop-blur-sm transition-colors ${
            isCritical
              ? 'border-rose-400'
              : isModerate
              ? 'border-amber-300'
              : 'border-emerald-300'
          }`}
        >
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white ${
              isCritical ? 'bg-rose-600' : isModerate ? 'bg-amber-500' : 'bg-emerald-600'
            }`}
          >
            <Database className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-bold text-slate-900">{targetLabel}</div>
            <div className="truncate text-[10px] text-slate-500">
              {answers.dataCategories.length} data{' '}
              {answers.dataCategories.length === 1 ? 'scope' : 'scopes'}
            </div>
          </div>
          {isCritical ? (
            <ShieldAlert className="h-4 w-4 shrink-0 text-rose-500" />
          ) : (
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
          )}
        </div>
      </div>

      {/* Compact Live Signal Tags at Bottom */}
      <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
        {answers.untrustedInputExposure && (
          <span className="rounded-full bg-rose-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-rose-700">
            Prompt Injection Surface
          </span>
        )}
        {answers.crossBorderOrEU && (
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-indigo-700">
            EU / GDPR
          </span>
        )}
        {answers.thirdPartyVendorInvolved && (
          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-800">
            3rd-Party Vendor
          </span>
        )}
        {!answers.untrustedInputExposure &&
          !answers.crossBorderOrEU &&
          !answers.thirdPartyVendorInvolved && (
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[10px] font-medium text-slate-500">
              Click tiles to shape your diagram
            </span>
          )}
      </div>
    </div>
  );
};
