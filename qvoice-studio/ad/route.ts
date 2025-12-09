import { NextRequest, NextResponse } from 'next/server';
import { getCurrentOrgId } from '@/lib/auth/org.server';
import { sendClaudeMessage } from '@/lib/ai/claude';
import { recordAdPreview, getQVoiceState } from '@/lib/qvoice/store';
import { GHOST_VOICES } from '@/lib/qvoice/ghostVoices';

const DEMO_VIDEO_URL =
  process.env.QVOICE_DEMO_VIDEO_URL ??
  'https://cdn.coverr.co/videos/coverr-a-consultation-between-two-colleagues-5824/1080p.mp4';

const SYSTEM_PROMPT = `You are an award-winning direct-response creative director for e-commerce brands.
Craft short, high-energy scripts for vertical videos. Respond with JSON matching:
{
  "summary": "...",
  "script": "... full voiceover ...",
  "shots": ["scene direction", "..."],
  "cta": "short CTA"
}
Keep tone persuasive, fun, modern.
`;

export async function POST(request: NextRequest) {
  try {
    const orgId = getCurrentOrgId();
    const body = (await request.json().catch(() => ({}))) as {
      modelId?: string;
      prompt?: string;
      format?: string;
      duration?: string;
      background?: string;
      overlay?: boolean;
      notes?: string;
    };

    if (!body.modelId || !body.prompt) {
      return NextResponse.json({ error: 'Missing voice model or prompt.' }, { status: 400 });
    }

    const state = await getQVoiceState(orgId);
    const model = state.models.find((item) => item.id === body.modelId);
    const ghost = GHOST_VOICES.find((voice) => voice.id === body.modelId);
    if (!model && !ghost) {
      return NextResponse.json({ error: 'Voice model not found.' }, { status: 404 });
    }
    const voiceName = model?.voiceName ?? ghost?.name ?? 'Voice';

    const raw =
      (await sendClaudeMessage(
        [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: `Brand voice: ${voiceName}. Prompt: ${body.prompt}. Format: ${body.format ?? 'vertical 9:16'}. Notes: ${
              body.notes ?? 'No additional notes.'
            }`,
          },
        ],
        { temperature: 0.6, maxTokens: 900 },
      )) ?? '{}';
    let parsed: {
      summary?: string;
      script?: string;
      shots?: string[];
      cta?: string;
    };
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = {
        summary: raw.slice(0, 280),
        script: raw,
        shots: [],
        cta: 'Shop now',
      };
    }

    const record = await recordAdPreview(orgId, {
      modelId: body.modelId,
      voiceName,
      prompt: body.prompt,
      format: body.format ?? 'vertical',
      duration: body.duration ?? '30s',
      background: body.background,
      overlay: body.overlay,
      script: parsed.script ?? raw,
      summary: parsed.summary ?? 'Custom ad concept.',
      shots: parsed.shots ?? [],
      cta: parsed.cta ?? 'Shop now',
      previewUrl: DEMO_VIDEO_URL,
    });

    return NextResponse.json({ success: true, result: record });
  } catch (error) {
    console.error('[qvoice/ad] failed', error);
    return NextResponse.json({ error: 'Unable to generate ad preview.' }, { status: 500 });
  }
}
