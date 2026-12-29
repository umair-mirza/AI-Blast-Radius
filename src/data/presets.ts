import { IntakeAnswers } from '../types';

export const DATA_CATEGORY_OPTIONS = [
  { id: 'Public / Marketing Docs', label: 'Public / Marketing Docs', riskWeight: 5, icon: 'Globe' },
  { id: 'Internal Docs & Wikis', label: 'Internal Docs & Wikis', riskWeight: 18, icon: 'FolderKanban' },
  { id: 'Employee PII & HR Records', label: 'Employee PII / HR', riskWeight: 28, icon: 'Users' },
  { id: 'Customer PII & Support Tickets', label: 'Customer PII / CRM', riskWeight: 30, icon: 'UserCheck' },
  { id: 'Financial, Billing & Contracts', label: 'Financial / Contracts', riskWeight: 32, icon: 'Landmark' },
  { id: 'Source Code, API Keys & Secrets', label: 'Source Code / Secrets', riskWeight: 35, icon: 'KeyRound' },
  { id: 'Creative IP & Brand Assets', label: 'Creative IP / Brand Assets', riskWeight: 20, icon: 'Palette' },
  { id: 'Regulated Health / HIPAA / PCI', label: 'Regulated (HIPAA / PCI)', riskWeight: 40, icon: 'HeartPulse' },
] as const;

export const DEFAULT_INTAKE_ANSWERS: IntakeAnswers = {
  projectName: '',
  requesterTeam: '',
  archetype: 'saas-connector',
  sourceSystem: '',
  targetSystem: '',
  useCaseSummary: '',
  capabilities: 'read-only',
  authDescription: '',
  dataCategories: ['Internal Docs & Wikis'],
  audience: 'single-team',
  untrustedInputExposure: false,
  crossBorderOrEU: false,
  thirdPartyVendorInvolved: true,
};
