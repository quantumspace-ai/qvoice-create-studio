import { NextResponse } from 'next/server';
import { getCurrentOrgId } from '@/lib/auth/org.server';
import { getQVoiceState } from '@/lib/qvoice/store';
import { GHOST_VOICES } from '@/lib/qvoice/ghostVoices';
import { checkTrialAvailability } from '@/lib/qvoice/trialLedger';

export async function GET() {
  const orgId = getCurrentOrgId();
  const [state, trialStatus] = await Promise.all([getQVoiceState(orgId), checkTrialAvailability(orgId, null)]);

  return NextResponse.json({
    success: true,
    result: {
      ghostVoices: GHOST_VOICES,
      models: state.models,
      jobs: state.jobs,
      ads: state.ads,
      drops: state.drops,
      trial: {
        available: trialStatus.ok,
        reason: trialStatus.ok ? undefined : trialStatus.reason,
      },
    },
    error: null,
  });
}
