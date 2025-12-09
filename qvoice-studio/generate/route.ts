import { NextRequest, NextResponse } from 'next/server';
import { getCurrentOrgId } from '@/lib/auth/org.server';
import { recordGenerationJob, getQVoiceState } from '@/lib/qvoice/store';
import { GHOST_VOICES } from '@/lib/qvoice/ghostVoices';

const DEMO_AUDIO_URL =
  'https://cdn.pixabay.com/download/audio/2022/03/15/audio_2b6420fef1.mp3?filename=future-bass-117251.mp3';

export async function POST(request: NextRequest) {
  try {
    const orgId = getCurrentOrgId();
    const payload = await request.json().catch(() => ({}));
    const text = typeof payload?.text === 'string' ? payload.text : 'Please provide a script.';
    const tone = typeof payload?.tone === 'string' ? payload.tone : 'neutral';
    const modelId = typeof payload?.modelId === 'string' ? payload.modelId : '';

    if (!modelId) {
      return NextResponse.json(
        { success: false, result: null, error: 'Select a trained voice first.' },
        { status: 400 },
      );
    }

    const state = await getQVoiceState(orgId);
    const hasModel = state.models.some((model) => model.id === modelId);
    const isGhost = GHOST_VOICES.some((voice) => voice.id === modelId);

    if (!hasModel && !isGhost) {
      return NextResponse.json(
        { success: false, result: null, error: 'Voice model not found.' },
        { status: 404 },
      );
    }

    const previewUrl = `${DEMO_AUDIO_URL}&preview=${Date.now()}`;
    await recordGenerationJob(orgId, { modelId, text, tone, previewUrl });

    return NextResponse.json({
      success: true,
      result: {
        audioUrl: previewUrl,
        modelId,
        tone,
        text,
        generatedAt: new Date().toISOString(),
      },
      error: null,
    });
  } catch (error) {
    console.error('QVoiceStudio generate error', error);
    return NextResponse.json(
      {
        success: false,
        result: null,
        error: 'Unable to generate audio preview.',
      },
      { status: 500 },
    );
  }
}
