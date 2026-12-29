import { BlastRadiusReport, IntakeAnswers, LLMConfig, LLMProviderType } from '../types';

export const PROVIDER_DEFAULT_MODELS: Record<LLMProviderType, string[]> = {
  gemini: [
    'gemini-3.5-flash-lite',
    'gemini-3.6-flash',
    'gemini-3-flash-preview',
    'gemini-2.5-flash-lite',
  ],
  openai: ['gpt-4.1-mini', 'gpt-4o-mini', 'gpt-4.1'],
  anthropic: [
    'claude-sonnet-4-20250514',
    'claude-3-7-sonnet-latest',
    'claude-3-5-haiku-latest',
  ],
  'openai-compatible': ['gpt-4o-mini', 'gpt-4.1-mini', 'openai/gpt-4o-mini'],
};

export function loadEnvLLMConfig(): LLMConfig {
  const env = import.meta.env;
  const envGenericKey = (env.VITE_LLM_API_KEY as string | undefined)?.trim() || '';
  const envGeminiKey = (env.VITE_GEMINI_API_KEY as string | undefined)?.trim() || '';
  const envOpenAIKey = (env.VITE_OPENAI_API_KEY as string | undefined)?.trim() || '';
  const envAnthropicKey = (env.VITE_ANTHROPIC_API_KEY as string | undefined)?.trim() || '';

  let provider: LLMProviderType =
    (env.VITE_LLM_PROVIDER as LLMProviderType | undefined) || 'gemini';
  let apiKey = envGenericKey;

  if (!apiKey) {
    if (envGeminiKey) {
      provider = 'gemini';
      apiKey = envGeminiKey;
    } else if (envOpenAIKey) {
      provider = 'openai';
      apiKey = envOpenAIKey;
    } else if (envAnthropicKey) {
      provider = 'anthropic';
      apiKey = envAnthropicKey;
    }
  }

  return {
    provider,
    apiKey,
    model: (env.VITE_LLM_MODEL as string | undefined)?.trim() || '',
    baseUrl:
      (env.VITE_LLM_BASE_URL as string | undefined)?.trim() || 'https://openrouter.ai/api/v1',
  };
}

function buildSystemPrompt(answers: IntakeAnswers): string {
  return `You are Principal AI Security Architect & Technology Legal Counsel for an enterprise Security & IT Architecture Review Board.
Evaluate the following AI / MCP / SaaS integration request submitted by a user and output ONLY a valid JSON object matching the exact schema below (no markdown fences, no commentary outside JSON).

USER INTEGRATION REQUEST:
${JSON.stringify(answers, null, 2)}

REQUIRED JSON SCHEMA:
{
  "overallScore": number (integer 10 to 99 representing blast radius risk),
  "blastTier": "Contained Spark" | "Controlled Detonation" | "High Blast Radius" | "Critical Meltdown",
  "severity": "low" | "moderate" | "high" | "critical",
  "executiveVerdict": "2-3 crisp sentences explaining the core risk posture and conditional approval stance.",
  "topTakeaway": "1 punchy sentence highlighting the #1 highest-leverage architectural fix.",
  "attackChainSteps": ["1. Entry...", "2. ...", "3. ...", "4. ..."],
  "dangers": [
    {
      "id": "danger-1",
      "title": "Specific technical & plain-English danger title",
      "category": "e.g., OWASP LLM01 / Confused Deputy / MCP Tool Poisoning / Oversharing",
      "severity": "low" | "moderate" | "high" | "critical",
      "whyDangerous": "Clear explanation of WHY this specific setup is dangerous",
      "realisticExploitStory": "Concrete, vivid scenario of how this goes wrong in real life",
      "affectedAsset": "Specific system or data store impacted"
    }
  ],
  "whiteboardNodes": [
    {
      "id": "node-actor",
      "label": "Short node title (max 28 chars)",
      "subtitle": "Role or system detail",
      "zone": "actor" | "ai-runtime" | "bridge" | "target-data",
      "kind": "actor" | "ai-agent" | "mcp-bridge" | "data-system" | "threat-note",
      "riskLevel": "safe" | "low" | "moderate" | "high" | "critical",
      "protocolOrBadge": "Short badge like OAUTH2, MCP-STDIO, GRAPH API, THREAT PIN",
      "securityNote": "What happens here & why it matters for security",
      "hardenedControl": "How to lock down this specific component"
    }
  ],
  "whiteboardEdges": [
    {
      "id": "edge-1",
      "source": "must match a whiteboardNodes id",
      "target": "must match a whiteboardNodes id",
      "label": "Short flow label (max 24 chars)",
      "isAttackVector": boolean,
      "riskReason": "Why this data/auth flow is risky",
      "hardenedLabel": "Short label of how this flow looks once hardened"
    }
  ],
  "legalOversight": {
    "status": "required" | "recommended" | "not-required",
    "headline": "Clear verdict on whether Legal / Privacy Counsel oversight is needed",
    "rationale": "2-3 sentences explaining legal, DPA, GDPR/AI Act, IP/copyright, or sub-processor triggers",
    "triggeredDomains": ["Domain 1", "Domain 2"],
    "questionsForCounsel": ["Specific question 1?", "Specific question 2?", "Specific question 3?"],
    "requiredArtifacts": ["DPA...", "DPIA..."]
  },
  "bestPractices": [
    {
      "id": "bp-1",
      "pillar": "Identity & Auth" | "MCP & Tool Sandboxing" | "Data & Prompt Guardrails" | "Telemetry & Kill-Switch",
      "title": "Actionable control title",
      "description": "Concrete implementation guidance",
      "priority": "must-have" | "recommended"
    }
  ],
  "nextSteps": [
    {
      "id": "ns-1",
      "phase": "Before Prototype" | "Before Production" | "Ongoing Operations",
      "owner": "Team responsible (e.g., Requester + IAM, Legal, AppSec)",
      "action": "Concrete next step",
      "deliverable": "Artifact or proof of completion"
    }
  ]
}

IMPORTANT RULES FOR OUTPUT STYLE & WHITEBOARD NODES:
- Rely on the user's integration description ("useCaseSummary", "sourceSystem", "targetSystem", "archetype") to infer AI hosting and connector runtime details; if not specified, highlight key hosting/data-residency assumptions to verify.
- Assume actions run autonomously (without human-in-the-loop approval) UNLESS the user explicitly describes manual review, approval, or human confirmation inside "useCaseSummary".
- Evaluate "authDescription" carefully; if it is blank or says "not sure", treat authentication as an open risk and recommend an appropriate auth pattern.
- Be ultra-concise, sharp, and punchy (no filler prose! Keep descriptions to 1-2 short sentences max).
- Include 5 to 6 whiteboardNodes spanning all 4 zones ("actor", "ai-runtime", "bridge", "target-data") plus at least 1 "threat-note" node highlighting the top attack vector.
- Include 4 to 6 whiteboardEdges connecting valid node IDs.
- Include 3 to 4 vivid, tailored items in "dangers", 4 to 5 items in "bestPractices", and 4 to 5 items in "nextSteps".`;
}

function extractJsonObject(raw: string): Record<string, unknown> {
  const cleaned = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
    }
    throw new Error('Could not parse structured JSON from LLM response.');
  }
}

class ModelCallError extends Error {
  status: number;
  retryable: boolean;

  constructor(message: string, status: number, retryable: boolean) {
    super(message);
    this.status = status;
    this.retryable = retryable;
  }
}

function isRetryableStatus(status: number): boolean {
  // Retry next fallback model on 404 (deprecated/unavailable model), 429 (quota/rate limit), or 5xx (overloaded/high demand)
  return status === 404 || status === 429 || status >= 500;
}

function extractApiErrorSummary(errBody: string): string {
  try {
    const parsed = JSON.parse(errBody);
    const msg = parsed?.error?.message || parsed?.message;
    if (typeof msg === 'string' && msg.trim()) {
      return msg.trim().slice(0, 180);
    }
  } catch {
    // Fallback to raw text
  }
  return errBody.trim().slice(0, 180);
}

async function callSingleModel(
  prompt: string,
  config: LLMConfig,
  model: string
): Promise<string> {
  if (config.provider === 'gemini') {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(config.apiKey.trim())}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.35,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      throw new ModelCallError(
        `${model} (${res.status}): ${extractApiErrorSummary(errBody)}`,
        res.status,
        isRetryableStatus(res.status)
      );
    }

    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  }

  if (config.provider === 'openai' || config.provider === 'openai-compatible') {
    const base =
      config.provider === 'openai'
        ? 'https://api.openai.com/v1'
        : (config.baseUrl || 'https://openrouter.ai/api/v1').replace(/\/+$/, '');

    const res = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey.trim()}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.35,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'You are an enterprise AI Security Architect & Legal Reviewer. Respond strictly with valid JSON.',
          },
          { role: 'user', content: prompt },
        ],
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      throw new ModelCallError(
        `${model} (${res.status}): ${extractApiErrorSummary(errBody)}`,
        res.status,
        isRetryableStatus(res.status)
      );
    }

    const data = await res.json();
    return data?.choices?.[0]?.message?.content || '';
  }

  // Anthropic
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': config.apiKey.trim(),
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      temperature: 0.35,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new ModelCallError(
      `${model} (${res.status}): ${extractApiErrorSummary(errBody)}`,
      res.status,
      isRetryableStatus(res.status)
    );
  }

  const data = await res.json();
  return data?.content?.[0]?.text || '';
}

export async function evaluateWithLLM(
  answers: IntakeAnswers,
  config: LLMConfig
): Promise<BlastRadiusReport> {
  if (!config.apiKey.trim()) {
    throw new Error(
      'Missing API key in .env! Copy .env.example to .env, set VITE_LLM_API_KEY (and optional VITE_LLM_MODEL), then restart npm run dev.'
    );
  }

  const prompt = buildSystemPrompt(answers);

  // Build deduplicated ordered list: custom VITE_LLM_MODEL first (if provided), then provider's 3+ defaults
  const defaults = PROVIDER_DEFAULT_MODELS[config.provider] || PROVIDER_DEFAULT_MODELS.gemini;
  const candidateModels = Array.from(
    new Set([config.model.trim(), ...defaults].filter(Boolean))
  );

  let rawText = '';
  let usedModel = candidateModels[0];
  const attemptErrors: string[] = [];

  for (const candidate of candidateModels) {
    try {
      rawText = await callSingleModel(prompt, config, candidate);
      usedModel = candidate;
      break;
    } catch (err) {
      if (err instanceof ModelCallError) {
        attemptErrors.push(err.message);
        if (!err.retryable) {
          throw new Error(
            `${config.provider.toUpperCase()} error — ${err.message}. Verify your API key or set a custom model via VITE_LLM_MODEL in .env.`
          );
        }
        // Retryable (404 unavailable/deprecated, 429 rate-limit, 503 high demand) -> try next model
        continue;
      }
      attemptErrors.push(err instanceof Error ? err.message : String(err));
    }
  }

  if (!rawText) {
    const triedList = candidateModels.join(' → ');
    const lastReason = attemptErrors[attemptErrors.length - 1] || 'Provider temporarily unavailable';
    throw new Error(
      `All fallback models failed (${triedList}). Last error: ${lastReason}. Tip: Set a custom available model via VITE_LLM_MODEL=<model-id> in your .env file and restart npm run dev.`
    );
  }

  const parsed = extractJsonObject(rawText) as Partial<BlastRadiusReport>;

  if (!Array.isArray(parsed.whiteboardNodes) || parsed.whiteboardNodes.length === 0) {
    throw new Error('LLM returned an incomplete schema (missing whiteboardNodes). Please retry.');
  }

  const nodeIds = new Set(parsed.whiteboardNodes.map((n) => n.id));
  const validEdges = Array.isArray(parsed.whiteboardEdges)
    ? parsed.whiteboardEdges.filter((e) => nodeIds.has(e.source) && nodeIds.has(e.target))
    : [];

  const score =
    typeof parsed.overallScore === 'number'
      ? Math.min(99, Math.max(8, Math.round(parsed.overallScore)))
      : 55;

  return {
    generatedAt: new Date().toISOString(),
    evaluatedBy: `${config.provider.toUpperCase()} (${usedModel})`,
    overallScore: score,
    blastTier:
      parsed.blastTier ||
      (score >= 78
        ? 'Critical Meltdown'
        : score >= 56
        ? 'High Blast Radius'
        : score >= 35
        ? 'Controlled Detonation'
        : 'Contained Spark'),
    severity:
      parsed.severity ||
      (score >= 78 ? 'critical' : score >= 56 ? 'high' : score >= 35 ? 'moderate' : 'low'),
    executiveVerdict:
      parsed.executiveVerdict || 'AI security architecture review completed.',
    topTakeaway:
      parsed.topTakeaway ||
      'Enforce per-user delegated OAuth and strict human approval for state-mutating actions.',
    attackChainSteps: Array.isArray(parsed.attackChainSteps) ? parsed.attackChainSteps : [],
    dangers: Array.isArray(parsed.dangers) ? parsed.dangers : [],
    whiteboardNodes: parsed.whiteboardNodes,
    whiteboardEdges: validEdges,
    legalOversight: {
      status: parsed.legalOversight?.status || 'recommended',
      headline:
        parsed.legalOversight?.headline ||
        'Review vendor Data Processing Addendum and data classification scope',
      rationale: parsed.legalOversight?.rationale || '',
      triggeredDomains: parsed.legalOversight?.triggeredDomains || [],
      questionsForCounsel: parsed.legalOversight?.questionsForCounsel || [],
      requiredArtifacts: parsed.legalOversight?.requiredArtifacts || [],
    },
    bestPractices: Array.isArray(parsed.bestPractices) ? parsed.bestPractices : [],
    nextSteps: Array.isArray(parsed.nextSteps) ? parsed.nextSteps : [],
  };
}
