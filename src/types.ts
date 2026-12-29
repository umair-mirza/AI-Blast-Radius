export type IntegrationArchetype =
  | 'external-mcp'
  | 'custom-mcp'
  | 'saas-connector'
  | 'rag-pipeline'
  | 'autonomous-agent';

export type ActionCapability =
  | 'read-only'
  | 'read-write'
  | 'admin-destructive';

export type AuthMechanism =
  | 'user-oauth'
  | 'shared-service-account'
  | 'static-api-key'
  | 'no-auth-local';

export type HumanOversight =
  | 'strict-hitl'
  | 'selective-hitl'
  | 'fully-autonomous';

export type ModelHosting =
  | 'public-llm'
  | 'enterprise-zdr'
  | 'private-vpc'
  | 'vendor-embedded';

export type NetworkBoundary =
  | 'local-desktop'
  | 'internal-vpc'
  | 'cloud-bridge';

export type UserAudience =
  | 'single-team'
  | 'org-wide'
  | 'external-customers';

export interface IntakeAnswers {
  projectName: string;
  requesterTeam: string;
  archetype: IntegrationArchetype;
  sourceSystem: string;
  targetSystem: string;
  useCaseSummary: string;
  capabilities: ActionCapability;
  authMechanism: AuthMechanism;
  humanOversight: HumanOversight;
  dataCategories: string[];
  modelHosting: ModelHosting;
  networkBoundary: NetworkBoundary;
  audience: UserAudience;
  untrustedInputExposure: boolean;
  crossBorderOrEU: boolean;
  thirdPartyVendorInvolved: boolean;
}

export type RiskSeverity = 'low' | 'moderate' | 'high' | 'critical';

export interface DangerScenario {
  id: string;
  title: string;
  category: string;
  severity: RiskSeverity;
  whyDangerous: string;
  realisticExploitStory: string;
  affectedAsset: string;
}

export type WhiteboardZone = 'actor' | 'ai-runtime' | 'bridge' | 'target-data';

export type WhiteboardNodeKind =
  | 'actor'
  | 'ai-agent'
  | 'mcp-bridge'
  | 'data-system'
  | 'threat-note'
  | 'shield-control';

export interface WhiteboardNodeData {
  id: string;
  label: string;
  subtitle: string;
  zone: WhiteboardZone;
  kind: WhiteboardNodeKind;
  riskLevel: RiskSeverity | 'safe';
  protocolOrBadge: string;
  securityNote: string;
  hardenedControl: string;
}

export interface WhiteboardEdgeData {
  id: string;
  source: string;
  target: string;
  label: string;
  isAttackVector: boolean;
  riskReason?: string;
  hardenedLabel?: string;
}

export type LegalVerdictStatus =
  | 'required'
  | 'recommended'
  | 'not-required';

export interface LegalOversightAssessment {
  status: LegalVerdictStatus;
  headline: string;
  rationale: string;
  triggeredDomains: string[];
  questionsForCounsel: string[];
  requiredArtifacts: string[];
}

export interface BestPracticeItem {
  id: string;
  pillar: 'Identity & Auth' | 'MCP & Tool Sandboxing' | 'Data & Prompt Guardrails' | 'Telemetry & Kill-Switch';
  title: string;
  description: string;
  priority: 'must-have' | 'recommended';
}

export interface NextStepAction {
  id: string;
  phase: 'Before Prototype' | 'Before Production' | 'Ongoing Operations';
  owner: string;
  action: string;
  deliverable: string;
}

export interface BlastRadiusReport {
  generatedAt: string;
  evaluatedBy: string;
  overallScore: number; // 0 - 100
  blastTier: 'Contained Spark' | 'Controlled Detonation' | 'High Blast Radius' | 'Critical Meltdown';
  severity: RiskSeverity;
  executiveVerdict: string;
  topTakeaway: string;
  attackChainSteps: string[];
  dangers: DangerScenario[];
  whiteboardNodes: WhiteboardNodeData[];
  whiteboardEdges: WhiteboardEdgeData[];
  legalOversight: LegalOversightAssessment;
  bestPractices: BestPracticeItem[];
  nextSteps: NextStepAction[];
}

export type LLMProviderType = 'gemini' | 'openai' | 'anthropic' | 'openai-compatible';

export interface LLMConfig {
  provider: LLMProviderType;
  apiKey: string;
  model: string;
  baseUrl: string;
}
