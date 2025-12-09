import path from 'node:path';
import fs from 'node:fs/promises';
import { NextRequest, NextResponse } from 'next/server';
import { getCurrentOrgId } from '@/lib/auth/org.server';
import { recordTrainingJob } from '@/lib/qvoice/store';
import { QVOICE_PRICING, type QVoiceTierId } from '@/lib/qvoice/pricing';
import { getClientIp, hashIp } from '@/lib/qvoice/ip';
import { checkTrialAvailability, recordTrialClaim } from '@/lib/qvoice/trialLedger';
import { sanitizeOrgId } from '@/lib/auth/org';

const SAMPLE_DIR = path.join(process.cwd(), 'apps', 'web', 'data', 'qvoice-samples');

async function persistSample(orgId: string, file: File, durationSeconds: number) {
  const safeOrg = sanitizeOrgId(orgId);
  const buffer = Buffer.from(await file.arrayBuffer());
  const folder = path.join(SAMPLE_DIR, safeOrg);
  await fs.mkdir(folder, { recursive: true });
  const cleanName = file.name ? file.name.replace(/[^a-z0-9.\-_]/gi, '_') : 'sample.webm';
  const fileName = `${Date.now()}-${cleanName}`;
  const diskPath = path.join(folder, fileName);
  await fs.writeFile(diskPath, buffer);

  return {
    path: path.relative(path.join(process.cwd(), 'apps', 'web'), diskPath),
    originalName: file.name || 'sample',
    durationSeconds,
    sizeBytes: buffer.length,
    uploadedAt: new Date().toISOString(),
  };
}

function resolveTier(value: string | null | undefined): QVoiceTierId {
  if (!value) return 'trial';
  if (['trial', 'three', 'fifteen', 'thirty'].includes(value)) {
    return value as QVoiceTierId;
  }
  return 'trial';
}

export async function POST(request: NextRequest) {
  try {
    const orgId = getCurrentOrgId();
    const contentType = request.headers.get('content-type') ?? '';

    let payload: Record<string, unknown> = {};
    let sampleFile: File | null = null;

    if (contentType.includes('multipart/form-data')) {
      const form = await request.formData();
      payload = Object.fromEntries(form.entries());
      const maybeFile = form.get('sample');
      if (maybeFile instanceof File) {
        sampleFile = maybeFile;
      }
    } else {
      payload = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    }

    const mode = (payload.mode as string) ?? 'personal';
    const tier = resolveTier(payload.tier as string);
    const voiceName = (payload.voiceName as string) ?? 'custom-voice';
    const ghostTemplateId = (payload.ghostTemplateId as string) ?? null;
    const durationSeconds = Number(payload.duration ?? 0);

    const requiresSample = mode !== 'ghost';
    if (requiresSample && !sampleFile) {
      return NextResponse.json(
        { success: false, error: 'Upload an audio sample before training.', result: null },
        { status: 400 },
      );
    }

    const ipHash = hashIp(getClientIp(request));
    if (tier === 'trial') {
      const availability = await checkTrialAvailability(orgId, ipHash);
      if (!availability.ok) {
        return NextResponse.json(
          {
            success: false,
            result: null,
            error: availability.reason ?? 'Trial already claimed.',
          },
          { status: 429 },
        );
      }
    }

    const sampleMeta = requiresSample && sampleFile ? await persistSample(orgId, sampleFile, durationSeconds) : null;

    const training = await recordTrainingJob(orgId, {
      mode,
      tier,
      voiceName,
      sample: sampleMeta,
      ghostTemplateId,
    });

    if (tier === 'trial') {
      await recordTrialClaim(orgId, ipHash);
    }

    return NextResponse.json({
      success: true,
      result: {
        model: training.model,
        job: training.job,
        tier: QVOICE_PRICING[tier],
      },
      error: null,
    });
  } catch (error) {
    console.error('QVoiceStudio train error:', error);
    return NextResponse.json(
      {
        success: false,
        result: null,
        error: 'Unable to finish voice training.',
      },
      { status: 500 },
    );
  }
}
