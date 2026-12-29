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
  return `You are a sharp, pragmatic AI Security & Integration Architect advising a business or IT team member.
Evaluate the user's specific AI / MCP / SaaS integration request below and output ONLY a valid JSON object matching the exact schema (no markdown fences, no commentary outside JSON).

USER INTEGRATION REQUEST:
${JSON.stringify(answers, null, 2)}

CRITICAL FACT-CHECKING & CONTEXT INSTRUCTIONS:
1. ALWAYS anchor your analysis in the EXACT products, platforms, and systems named by the user ("sourceSystem", "targetSystem", "useCaseSummary", "authDescription"). Never give generic advice that ignores what they named.
2. FACT-CHECK EVERY TECHNICAL ASSUMPTION THE USER MADE against how the named product ACTUALLY works in real life!
   - Pay special attention to authentication, API keys, permission scopes, and MCP availability.
   - Example: If the user says they will use a "read-only API key" for ShareFile, SharePoint, Jira, etc., check whether that specific platform actually supports permission-scoped static API keys! (e.g., Citrix ShareFile uses OAuth 2.0 client ID/secret tied to a user/account's role rather than simple permission-scoped read-only API keys; Microsoft SharePoint / Graph does not support static API keys and requires Entra ID OAuth + Sites.Selected scoping; personal access tokens often inherit full user write permissions.)
   - Whenever the user's stated setup relies on a feature the named system does NOT support, or behaves differently in reality, call it out DIRECTLY inside "executiveVerdict", make it the #1 item in "dangers", reflect it on the Trust Bridge / Threat Pin in "whiteboardNodes", and give the real vendor-supported alternative in "bestPractices" and "nextSteps"!

REQUIRED JSON SCHEMA:
{
  "overallScore": number (integer 10 to 99 representing risk level),
  "blastTier": "Low Risk" | "Medium Risk" | "High Risk" | "Critical Risk",
  "severity": "low" | "moderate" | "high" | "critical",
  "executiveVerdict": "1-2 short, plain-English sentences (max 32 words) naming the user's specific system and calling out any false platform assumption or main risk.",
  "topTakeaway": "ONE short, plain-English sentence (max 20 words) naming the single best fix tailored to the named system.",
  "attackChainSteps": ["Short step 1 referencing the named system (max 14 words)", "Short step 2 (max 14 words)", "Short step 3 (max 14 words)", "Short step 4 (max 14 words)"],
  "dangers": [
    {
      "id": "danger-1",
      "title": "Short, plain-English headline referencing the real issue (max 8 words, zero jargon)",
      "category": "Simple 2-3 word label like Auth Limitation, File Oversharing, Hidden Prompt Trick, Unapproved Edits",
      "severity": "low" | "moderate" | "high" | "critical",
      "whyDangerous": "1-2 short, plain-English sentences (max 28 words) grounded in the user's exact named system and auth/workflow details.",
      "realisticExploitStory": "1 concrete, everyday example (max 26 words) using the user's actual named system.",
      "affectedAsset": "Specific named system or data affected"
    }
  ],
  "whiteboardNodes": [
    {
      "id": "node-actor",
      "label": "Short node title using user's actual system name (max 26 chars)",
      "subtitle": "Simple role or system",
      "zone": "actor" | "ai-runtime" | "bridge" | "target-data",
      "kind": "actor" | "ai-agent" | "mcp-bridge" | "data-system" | "threat-note",
      "riskLevel": "safe" | "low" | "moderate" | "high" | "critical",
      "protocolOrBadge": "Short simple tag reflecting actual vendor auth/protocol",
      "securityNote": "1 short plain-English sentence (max 16 words) specific to the named system",
      "hardenedControl": "1 short plain-English sentence (max 16 words) naming the real supported control for this product"
    }
  ],
  "whiteboardEdges": [
    {
      "id": "edge-1",
      "source": "must match a whiteboardNodes id",
      "target": "must match a whiteboardNodes id",
      "label": "Short simple flow label (max 22 chars)",
      "isAttackVector": boolean,
      "riskReason": "Short plain-English risk note",
      "hardenedLabel": "Short simple safe flow label (max 22 chars)"
    }
  ],
  "legalOversight": {
    "status": "required" | "recommended" | "not-required",
    "headline": "Short plain-English verdict on whether Legal needs to review this",
    "rationale": "1-2 short, plain-English sentences referencing the named vendor/data (privacy, vendor contract, customer data, copyright, etc.).",
    "triggeredDomains": ["Simple topic 1", "Simple topic 2"],
    "questionsForCounsel": ["Short plain question 1 referencing the named vendor?", "Short plain question 2?", "Short plain question 3?"],
    "requiredArtifacts": ["Simple document name 1", "Simple document name 2"]
  },
  "bestPractices": [
    {
      "id": "bp-1",
      "pillar": "Identity & Auth" | "MCP & Tool Sandboxing" | "Data & Prompt Guardrails" | "Telemetry & Kill-Switch",
      "title": "Short plain-English action title tailored to the named product (max 9 words)",
      "description": "1-2 short plain-English sentences (max 24 words) explaining the actual supported way to configure it safely.",
      "priority": "must-have" | "recommended"
    }
  ],
  "nextSteps": [
    {
      "id": "ns-1",
      "phase": "Before Prototype" | "Before Production" | "Ongoing Operations",
      "owner": "Simple team name (e.g., IT, Legal, Security, Your Team)",
      "action": "1 short plain-English step tailored to the named product (max 20 words)",
      "deliverable": "Short concrete outcome"
    }
  ]
}

IMPORTANT RULES FOR TONE, BREVITY & WHITEBOARD:
- WRITE IN SIMPLE, EVERYDAY ENGLISH. Avoid unexplained security jargon like "Confused Deputy", "BOLA", "OWASP LLM01", "ACLs", "Exfiltration", or "Non-repudiation".
- Explicitly weave real-world platform facts & any auth/permission mismatches for the user's named system directly into "executiveVerdict", "dangers", "whiteboardNodes", "bestPractices", and "nextSteps".
- Assume actions run automatically without human approval UNLESS the user explicitly describes manual review or confirmation inside "useCaseSummary".
- Include 5 to 6 whiteboardNodes spanning all 4 zones ("actor", "ai-runtime", "bridge", "target-data") plus 1 "threat-note" node highlighting the top risk.
- Include 4 to 6 whiteboardEdges connecting valid node IDs.
- Include 3 concise items in "dangers", 4 concise items in "bestPractices", and 4 concise items in "nextSteps".`;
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
        ? 'Critical Risk'
        : score >= 56
        ? 'High Risk'
        : score >= 35
        ? 'Medium Risk'
        : 'Low Risk'),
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
