# QVoice Studio – AI Voice Engine for Marketing

This repository contains a set of microservice endpoints powering **QVoice Studio**, an AI voice engine built by QuantumSpace. Use QVoice Studio to train your own voice models, generate custom audio clips, produce voice drops for campaigns, create ad concepts and video previews, and manage all voice assets for your brand.

## What's inside?

### `train/route.ts`
Upload a short audio sample (e.g. 30–60 seconds) and spin up a custom voice model. The endpoint accepts multipart form data (`sample` field) along with parameters for mode (`personal` or `ghost`), pricing tier (`trial`, `three`, `fifteen`, `thirty`), voice name, ghost template ID and sample duration. The server saves your sample and records a training job. A trial tier is available once per organisation.

### `generate/route.ts`
Generate an audio preview with your trained voice model. Send a JSON payload with `modelId`, `text` and optional `tone`. The endpoint validates that the model exists and returns a preview URL (by default a demo audio file) while recording a generation job. Use this to test your voice before full synthesis.

### `drop/route.ts`
Create a short voice “drop” for marketing campaigns. Provide your `modelId`, `text` and an optional `tag` and you’ll get back a record containing a demo audio URL. Ideal for generating catchphrases or product slogans with your brand’s voice.

### `ad/route.ts`
Craft a complete video ad concept: summary, script, shot directions and CTA. Provide your `modelId`, a `prompt` describing the product and optional notes; the endpoint uses a large language model (e.g. Anthropic Claude) and your voice name to generate a structured ad concept, then records a preview with a demo video URL. Perfect for e‑commerce ads in vertical format.

### `voices/route.ts`
Retrieve all available ghost voices and your trained models, jobs, drops, ads and trial status in one call. Use this to build a dashboard or choose which model to use.

### `demo/route.ts`
Returns a static demo voice with title, description, audio URL and transcript. Useful for showcasing QVoice Studio’s capabilities before training your own model.

## How to use

These files are designed to be placed into a Next.js `/app/api/qvoice-studio` folder. Each `route.ts` implements an HTTP handler for a specific endpoint and relies on shared utilities (e.g. `getQVoiceState`, `recordTrainingJob`) that live in QuantumSpace’s internal libraries. To adapt for your own use:

1. Copy the `qvoice-studio` directory into your Next.js project’s `/app/api` folder.
2. Implement or stub the required imports in `@/lib/qvoice/*` and `@/lib/auth/*` as needed. In our original system these handle authentication, pricing tiers, ghost voices, database storage and trial logic.
3. Provide environment variables or replace constants like `QVOICE_DEMO_VIDEO_URL` if you want to change default preview assets.
4. Deploy your Next.js API and hit endpoints like `/qvoice-studio/train` or `/qvoice-studio/generate` with JSON or multipart requests.

## Features

- 🔊 **Personal voice training** with tiered pricing and trial limits.
- 🎤 **Text‑to‑speech preview** generation with adjustable tone.
- 📣 **Voice drops** for short, punchy clips in campaigns.
- 🎬 **AI‑powered ad scripts** and video preview generation.
- 📋 **Dashboard endpoint** to list voices, jobs and trial status.
- 🧪 **Demo voice** to test before recording your own samples.

## Why QVoice Studio?

Most voice APIs are black boxes — you send text and get back a generic voice. QVoice Studio flips the script. Record your own voice, spin up a personal model in minutes and generate audio that sounds like you (or your brand ambassador). The additional ad and drop endpoints make it perfect for e‑commerce and marketing, giving you a full creative pipeline in one API.

## License

MIT — see the [LICENSE](LICENSE) file for details. Use it, hack it, build your own voice engine.

---

**Built by QuantumSpace – Building AI sh88 that saves time and prints money.**
