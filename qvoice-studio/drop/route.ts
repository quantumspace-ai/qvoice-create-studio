import { NextRequest, NextResponse } from 'next/server';
import { getCurrentOrgId } from '@/lib/auth/org.server';
import { recordVoiceDrop, getQVoiceState } from '@/lib/qvoice/store';

const DEMO_AUDIO_URL =
  'https://cdn.pixabay.com/download/audio/2022/03/15/audio_2b6420fef1.mp3?filename=future-bass-117251.mp3';

export async function POST(request: NextRequest) {
  try {
    const orgId = getCurrentOrgId();
    const body = (await request.json().catch(() => ({}))) as {
      modelId?: string;
      text?: string;
      tag?: string;
    };

    if (!body.modelId || !body.text) {
      return NextResponse.json({ error: 'Missing voice model or text.' }, { status: 400 });
    }

    const state = await getQVoiceState(orgId);
    const model = state.models.find((item) => item.id === body.modelId);
    if (!model) {
      return NextResponse.json({ error: 'Voice model not found.' }, { status: 404 });
    }

    const record = await recordVoiceDrop(orgId, {
      modelId: body.modelId,
      text: body.text.trim(),
      tag: body.tag?.trim() || 'general',
      audioUrl: `${DEMO_AUDIO_URL}&drop=${Date.now()}`,
    });

    return NextResponse.json({ success: true, result: record });
  } catch (error) {
    console.error('[qvoice/drop] failed', error);
    return NextResponse.json({ error: 'Unable to generate voice drop.' }, { status: 500 });
  }
}
