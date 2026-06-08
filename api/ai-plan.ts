/**
 * POST /api/ai-plan
 *
 * Accepts: { mood: string, score: number }
 * Returns: DetoxPlan | ErrorResponse
 *
 * Compatible with Vite dev-server middleware and Vercel serverless functions
 * (both expect a default export of `async function handler(req: Request): Promise<Response>`).
 */

import OpenAI from 'openai';

// ── Types ────────────────────────────────────────────────────────────────────

interface RequestBody {
  mood: string;
  score: number;
}

interface Activity {
  type: string;
  name: string;
  description: string;
  durationMinutes: number;
}

interface DetoxPlan {
  activities: Activity[];
  totalMinutes: number;
}

interface ErrorResponse {
  error: string;
  code: 'timeout' | 'invalid_response' | 'api_error';
}

// ── Constants ─────────────────────────────────────────────────────────────────

const ALLOWED_TYPES = new Set([
  'breathwork',
  'mindful movement',
  'journaling',
  'cold water exposure',
  'brief walk',
  'silent rest',
  'stretching',
]);

const SYSTEM_PROMPT = `You are a calm, supportive digital detox coach. \
Generate a JSON detox plan with 2-5 activities chosen ONLY from: \
breathwork, mindful movement, journaling, cold water exposure, brief walk, silent rest, stretching. \
Each activity has: type (one of the above), name (≤60 chars), description (≤200 chars, plain language), \
durationMinutes (integer 1-15). \
Respond ONLY with valid JSON. No markdown fences. No extra fields.`;

// JSON schema passed to OpenAI structured output
const DETOX_PLAN_SCHEMA = {
  type: 'object',
  properties: {
    activities: {
      type: 'array',
      minItems: 2,
      maxItems: 5,
      items: {
        type: 'object',
        properties: {
          type: {
            type: 'string',
            enum: [
              'breathwork',
              'mindful movement',
              'journaling',
              'cold water exposure',
              'brief walk',
              'silent rest',
              'stretching',
            ],
          },
          name: { type: 'string' },
          description: { type: 'string' },
          durationMinutes: { type: 'integer' },
        },
        required: ['type', 'name', 'description', 'durationMinutes'],
        additionalProperties: false,
      },
    },
  },
  required: ['activities'],
  additionalProperties: false,
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function jsonResponse(body: DetoxPlan | ErrorResponse, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function validatePlan(raw: unknown): DetoxPlan | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const obj = raw as Record<string, unknown>;

  if (!Array.isArray(obj['activities'])) return null;
  const activities = obj['activities'] as unknown[];

  if (activities.length < 2 || activities.length > 5) return null;

  const parsed: Activity[] = [];

  for (const item of activities) {
    if (typeof item !== 'object' || item === null) return null;
    const a = item as Record<string, unknown>;

    const type = a['type'];
    const name = a['name'];
    const description = a['description'];
    const durationMinutes = a['durationMinutes'];

    if (typeof type !== 'string' || !ALLOWED_TYPES.has(type)) return null;
    if (typeof name !== 'string' || name.length === 0 || name.length > 60) return null;
    if (typeof description !== 'string' || description.length === 0 || description.length > 200) return null;
    if (
      typeof durationMinutes !== 'number' ||
      !Number.isInteger(durationMinutes) ||
      durationMinutes < 1 ||
      durationMinutes > 15
    ) return null;

    parsed.push({ type, name, description, durationMinutes });
  }

  const totalMinutes = parsed.reduce((sum, a) => sum + a.durationMinutes, 0);
  return { activities: parsed, totalMinutes };
}

// ── Handler ───────────────────────────────────────────────────────────────────

export default async function handler(req: Request): Promise<Response> {
  // Only accept POST
  if (req.method !== 'POST') {
    return jsonResponse(
      { error: 'Method not allowed', code: 'api_error' },
      405,
    );
  }

  // Parse and validate request body
  let body: RequestBody;
  try {
    body = (await req.json()) as RequestBody;
    if (typeof body.mood !== 'string' || typeof body.score !== 'number') {
      return jsonResponse(
        { error: 'Invalid request body', code: 'api_error' },
        400,
      );
    }
  } catch {
    return jsonResponse(
      { error: 'Invalid request body', code: 'api_error' },
      400,
    );
  }

  // Build OpenAI client (API key from environment)
  const apiKey = process.env['OPENAI_API_KEY'];
  if (!apiKey) {
    return jsonResponse(
      { error: 'AI service error', code: 'api_error' },
      502,
    );
  }

  const openai = new OpenAI({ apiKey });

  // 15-second abort controller
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15_000);

  try {
    const completion = await openai.chat.completions.create(
      {
        model: 'gpt-4o-mini',
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: 'detox_plan',
            strict: true,
            schema: DETOX_PLAN_SCHEMA,
          },
        },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: `My current mood: ${body.mood}\nOverstimulation score: ${body.score}/10`,
          },
        ],
      },
      { signal: controller.signal },
    );

    clearTimeout(timeoutId);

    // Extract and parse the AI response
    const rawContent = completion.choices[0]?.message?.content ?? '';

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawContent);
    } catch {
      return jsonResponse(
        { error: 'Invalid response from AI', code: 'invalid_response' },
        502,
      );
    }

    const plan = validatePlan(parsed);
    if (!plan) {
      return jsonResponse(
        { error: 'Invalid response from AI', code: 'invalid_response' },
        502,
      );
    }

    return jsonResponse(plan, 200);
  } catch (err: unknown) {
    clearTimeout(timeoutId);

    // AbortError → timeout
    if (
      err instanceof Error &&
      (err.name === 'AbortError' || err.message.includes('abort'))
    ) {
      return jsonResponse(
        { error: 'Request timed out', code: 'timeout' },
        504,
      );
    }

    // All other errors → generic API error
    return jsonResponse(
      { error: 'AI service error', code: 'api_error' },
      502,
    );
  }
}
