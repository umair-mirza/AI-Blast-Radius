import { IntakeAnswers } from '../types';

export interface ScenarioPreset {
  id: string;
  badge: string;
  title: string;
  tagline: string;
  accentColor: string;
  answers: IntakeAnswers;
}

export const DATA_CATEGORY_OPTIONS = [
  { id: 'Public / Marketing Docs', label: 'Public / Marketing Docs', riskWeight: 5, icon: 'Globe' },
  { id: 'Internal Wiki & SharePoint Sites', label: 'Internal Wiki & SharePoint', riskWeight: 18, icon: 'FolderKanban' },
  { id: 'Employee PII & HR Records', label: 'Employee PII / HR', riskWeight: 28, icon: 'Users' },
  { id: 'Customer PII & Support Tickets', label: 'Customer PII / CRM', riskWeight: 30, icon: 'UserCheck' },
  { id: 'Financial, Billing & Contracts', label: 'Financial / Contracts', riskWeight: 32, icon: 'Landmark' },
  { id: 'Source Code, API Keys & Secrets', label: 'Source Code / Secrets', riskWeight: 35, icon: 'KeyRound' },
  { id: 'Creative IP & Brand Assets', label: 'Creative IP / Brand Assets', riskWeight: 20, icon: 'Palette' },
  { id: 'Regulated Health / HIPAA / PCI', label: 'Regulated (HIPAA / PCI)', riskWeight: 40, icon: 'HeartPulse' },
] as const;

export const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: 'sharepoint-internal-app',
    badge: 'SaaS + SharePoint',
    title: 'Internal App → SharePoint AI Assistant',
    tagline: 'Connect an internal employee portal to Microsoft SharePoint libraries so an LLM can answer policy & project questions.',
    accentColor: 'sky',
    answers: {
      projectName: 'AskPortal SharePoint Brain',
      requesterTeam: 'Internal Platform & PeopleOps',
      archetype: 'saas-connector',
      sourceSystem: 'Internal Employee Portal (React/Node)',
      targetSystem: 'Microsoft SharePoint Online & Graph API',
      useCaseSummary:
        'Allow employees inside our internal portal to ask natural-language questions across SharePoint document libraries, project folders, and onboarding decks, and draft summary pages back into team sites.',
      capabilities: 'read-write',
      authMechanism: 'shared-service-account',
      humanOversight: 'selective-hitl',
      dataCategories: [
        'Internal Wiki & SharePoint Sites',
        'Employee PII & HR Records',
        'Financial, Billing & Contracts',
      ],
      modelHosting: 'enterprise-zdr',
      networkBoundary: 'cloud-bridge',
      audience: 'org-wide',
      untrustedInputExposure: true,
      crossBorderOrEU: true,
      thirdPartyVendorInvolved: true,
    },
  },
  {
    id: 'custom-mcp-billing',
    badge: 'Build Custom MCP',
    title: 'Custom MCP Server for Internal CRM & Postgres',
    tagline: 'Engineering wants to expose internal order management & SQL database tools via a custom MCP server for Claude/Cursor.',
    accentColor: 'rose',
    answers: {
      projectName: 'OrderOps Internal MCP Server',
      requesterTeam: 'Core Commerce Engineering',
      archetype: 'custom-mcp',
      sourceSystem: 'AI Coding & Ops Assistants (Claude Desktop / IDE)',
      targetSystem: 'Internal Order Management API & Production Postgres',
      useCaseSummary:
        'Build an internal Model Context Protocol (MCP) server exposing tools to look up customer orders, inspect failed invoices, run diagnostic queries, and trigger refund credits directly from an AI assistant.',
      capabilities: 'admin-destructive',
      authMechanism: 'static-api-key',
      humanOversight: 'fully-autonomous',
      dataCategories: [
        'Customer PII & Support Tickets',
        'Financial, Billing & Contracts',
        'Source Code, API Keys & Secrets',
      ],
      modelHosting: 'public-llm',
      networkBoundary: 'internal-vpc',
      audience: 'single-team',
      untrustedInputExposure: true,
      crossBorderOrEU: true,
      thirdPartyVendorInvolved: false,
    },
  },
  {
    id: 'adobe-external-mcp',
    badge: '3rd-Party MCP',
    title: 'Integrate with Adobe Creative MCP Server',
    tagline: 'Marketing & Design want AI agents to connect to an Adobe MCP server to generate, edit, and publish brand campaign assets.',
    accentColor: 'violet',
    answers: {
      projectName: 'CampaignStudio Adobe MCP Bridge',
      requesterTeam: 'Brand Design & Growth Marketing',
      archetype: 'external-mcp',
      sourceSystem: 'Internal Campaign Brief Agent',
      targetSystem: 'Adobe Creative Cloud / Firefly MCP Server',
      useCaseSummary:
        'Connect our internal marketing brief assistant to an Adobe MCP server to pull unreleased product launch briefs, inspect brand templates, batch-generate localized campaign graphics, and push assets to shared folders.',
      capabilities: 'read-write',
      authMechanism: 'user-oauth',
      humanOversight: 'strict-hitl',
      dataCategories: [
        'Public / Marketing Docs',
        'Creative IP & Brand Assets',
        'Internal Wiki & SharePoint Sites',
      ],
      modelHosting: 'vendor-embedded',
      networkBoundary: 'cloud-bridge',
      audience: 'single-team',
      untrustedInputExposure: false,
      crossBorderOrEU: false,
      thirdPartyVendorInvolved: true,
    },
  },
  {
    id: 'autonomous-support-triage',
    badge: 'Autonomous Agent',
    title: 'Inbound Email & Jira Triage Agent',
    tagline: 'IT Support wants an AI agent that reads external customer emails, searches Confluence, and updates Jira tickets automatically.',
    accentColor: 'amber',
    answers: {
      projectName: 'AutoDesk Support Triage Agent',
      requesterTeam: 'Customer Support & IT Operations',
      archetype: 'autonomous-agent',
      sourceSystem: 'External Support Inbox (Zendesk / Email)',
      targetSystem: 'Jira Service Management, Confluence & Slack',
      useCaseSummary:
        'Automatically read every incoming external support email and attachment, search internal Confluence runbooks for troubleshooting answers, post internal Slack alerts, and update ticket priority or reply drafts.',
      capabilities: 'read-write',
      authMechanism: 'shared-service-account',
      humanOversight: 'fully-autonomous',
      dataCategories: [
        'Customer PII & Support Tickets',
        'Internal Wiki & SharePoint Sites',
      ],
      modelHosting: 'enterprise-zdr',
      networkBoundary: 'cloud-bridge',
      audience: 'external-customers',
      untrustedInputExposure: true,
      crossBorderOrEU: true,
      thirdPartyVendorInvolved: true,
    },
  },
];

export const DEFAULT_INTAKE_ANSWERS: IntakeAnswers = {
  projectName: '',
  requesterTeam: '',
  archetype: 'saas-connector',
  sourceSystem: '',
  targetSystem: '',
  useCaseSummary: '',
  capabilities: 'read-only',
  authMechanism: 'user-oauth',
  humanOversight: 'strict-hitl',
  dataCategories: ['Internal Wiki & SharePoint Sites'],
  modelHosting: 'enterprise-zdr',
  networkBoundary: 'internal-vpc',
  audience: 'single-team',
  untrustedInputExposure: false,
  crossBorderOrEU: false,
  thirdPartyVendorInvolved: true,
};
