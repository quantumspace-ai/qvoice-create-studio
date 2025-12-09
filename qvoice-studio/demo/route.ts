import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    success: true,
    result: {
      title: 'Demo Commercial Voice',
      description: 'Example promo voice - punchy, confident and ready for campaign concepts.',
      audioUrl:
        'https://cdn.pixabay.com/download/audio/2022/03/15/audio_2b6420fef1.mp3?filename=future-bass-117251.mp3',
      transcript:
        'Hey! This is the QVoice Studio demo. Your voice, your campaigns. Record 60 seconds and spin up your own AI model.',
    },
    error: null,
  });
}
