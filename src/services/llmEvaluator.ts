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
  return `You are a helpful AI Security & Legal Advisor explaining integration risks to a smart, non-technical business or IT team member.
Evaluate the following AI / MCP / SaaS integration request and output ONLY a valid JSON object matching the exact schema below (no markdown fences, no commentary outside JSON).

USER INTEGRATION REQUEST:
${JSON.stringify(answers, null, 2)}

REQUIRED JSON SCHEMA:
{
  "overallScore": number (integer 10 to 99 representing risk level),
  "blastTier": "Low Risk" | "Medium Risk" | "High Risk" | "Critical Risk",
  "severity": "low" | "moderate" | "high" | "critical",
  "executiveVerdict": "ONE short, plain-English sentence (max 22 words) summarizing the main risk and whether it is safe to proceed.",
  "topTakeaway": "ONE short, plain-English sentence (max 16 words) naming the single best fix.",
  "attackChainSteps": ["Short step 1 (max 12 words)", "Short step 2 (max 12 words)", "Short step 3 (max 12 words)", "Short step 4 (max 12 words)"],
  "dangers": [
    {
      "id": "danger-1",
      "title": "Short, plain-English headline (max 7 words, zero jargon)",
      "category": "Simple 2-3 word label like File Oversharing, Hidden Prompt Trick, Unapproved Edits, Data Leakage",
      "severity": "low" | "moderate" | "high" | "critical",
      "whyDangerous": "1 short, plain-English sentence (max 20 words) explaining why this is risky.",
      "realisticExploitStory": "1 concrete, everyday example (max 22 words) of how this goes wrong.",
      "affectedAsset": "Specific system or data affected"
    }
  ],
  "whiteboardNodes": [
    {
      "id": "node-actor",
      "label": "Short node title (max 26 chars)",
      "subtitle": "Simple role or system",
      "zone": "actor" | "ai-runtime" | "bridge" | "target-data",
      "kind": "actor" | "ai-agent" | "mcp-bridge" | "data-system" | "threat-note",
      "riskLevel": "safe" | "low" | "moderate" | "high" | "critical",
      "protocolOrBadge": "Short simple tag like USER LOGIN, SHARED KEY, API, TOP RISK",
      "securityNote": "1 short plain-English sentence (max 14 words) on what could go wrong here",
      "hardenedControl": "1 short plain-English sentence (max 14 words) on how to make this safe"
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
    "rationale": "1-2 short, plain-English sentences explaining why (privacy, vendor contract, customer data, copyright, etc.).",
    "triggeredDomains": ["Simple topic 1", "Simple topic 2"],
    "questionsForCounsel": ["Short plain question 1?", "Short plain question 2?", "Short plain question 3?"],
    "requiredArtifacts": ["Simple document name 1", "Simple document name 2"]
  },
  "bestPractices": [
    {
      "id": "bp-1",
      "pillar": "Identity & Auth" | "MCP & Tool Sandboxing" | "Data & Prompt Guardrails" | "Telemetry & Kill-Switch",
      "title": "Short plain-English action title (max 8 words)",
      "description": "1 short plain-English sentence (max 18 words) explaining how to do it.",
      "priority": "must-have" | "recommended"
    }
  ],
  "nextSteps": [
    {
      "id": "ns-1",
      "phase": "Before Prototype" | "Before Production" | "Ongoing Operations",
      "owner": "Simple team name (e.g., IT, Legal, Security, Your Team)",
      "action": "1 short plain-English step (max 18 words)",
      "deliverable": "Short concrete outcome"
    }
  ]
}

IMPORTANT RULES FOR TONE, BREVITY & WHITEBOARD:
- WRITE IN SIMPLE, EVERYDAY ENGLISH. Avoid security acronyms and jargon like "Confused Deputy", "BOLA", "OWASP LLM01", "ACLs", "Exfiltration", "Non-repudiation", or "Privilege Escalation". Explain things the way you would to a smart coworker outside Security.
- Keep EVERY field super brief and easy to scan — no paragraphs, no wordiness!
- Rely on the user's integration description ("useCaseSummary", "sourceSystem", "targetSystem", "archetype") to infer AI hosting and connector runtime details; if not specified, mention key assumptions to check.
- Assume actions run automatically without human approval UNLESS the user explicitly describes manual review or confirmation inside "useCaseSummary".
- Evaluate "authDescription" carefully; if blank or uncertain, flag login/permissions as an open risk and suggest a safer approach.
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
