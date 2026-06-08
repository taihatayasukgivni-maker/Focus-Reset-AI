import OpenAI from 'openai';
import type { Activity, SummaryData, ErrorResponse } from '../src/types.js';

const FALLBACK_TEXT =
  'Great work completing your reset. Take a moment to notice how you feel.';

const SYSTEM_PROMPT = `You are a warm, encouraging wellness coach. Write a 2-4 sentence summary for a user who just completed a digital detox session. Acknowledge the specific activities they did. Be warm but concise. Respond ONLY with JSON: { "summary": "..." }`;

interface RequestBody {
  activities: Activity[];
  totalSeconds: number;
}

function buildUserPrompt(activities: Activity[]): string {
  const list = activities
    .map((a) => `- ${a.name} (${a.durationMinutes} min)`)
    .join('\n');
  return `The user completed the following activities:\n${list}\n\nPlease write a warm summary.`;
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    const err: ErrorResponse = { error: 'Method not allowed', code: 'api_error' };
    return new Response(JSON.stringify(err), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body: RequestBody;
  try {
    body = (await req.json()) as RequestBody;
  } catch {
    const err: ErrorResponse = { error: 'Invalid JSON body', code: 'invalid_response' };
    return new Response(JSON.stringify(err), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { activities, totalSeconds } = body;

  const fallback: SummaryData = {
    text: FALLBACK_TEXT,
    totalSeconds,
    isFallback: true,
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10_000);

  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const completion = await client.chat.completions.create(
      {
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: buildUserPrompt(activities) },
        ],
        response_format: { type: 'json_object' },
      },
      { signal: controller.signal },
    );

    clearTimeout(timeoutId);

    const raw = completion.choices[0]?.message?.content ?? '';
    let parsed: { summary?: unknown };
    try {
      parsed = JSON.parse(raw) as { summary?: unknown };
    } catch {
      return new Response(JSON.stringify(fallback), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (typeof parsed.summary !== 'string' || parsed.summary.trim() === '') {
      return new Response(JSON.stringify(fallback), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const result: SummaryData = {
      text: parsed.summary,
      totalSeconds,
      isFallback: false,
    };

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    clearTimeout(timeoutId);
    return new Response(JSON.stringify(fallback), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
