# QVoice Studio API Routes

A small, MIT-licensed set of TypeScript route prototypes for voice-product
workflows in a Next.js application.

> Status: concept / integration skeleton. This repository is not a standalone
> voice-cloning service and does not contain a trained model, durable database,
> authentication implementation, or complete synthesis backend.

## Included routes

- `train/route.ts` — validates an uploaded sample and creates a training-job
  record through application-owned helper functions;
- `generate/route.ts` — creates a preview-generation record;
- `drop/route.ts` — models short campaign voice-output requests;
- `ad/route.ts` — models structured advertising-concept generation;
- `voices/route.ts` — returns voice and job state from an external application
  service;
- `demo/route.ts` — returns static demonstration metadata.

## Intended architecture

```mermaid
flowchart LR
    UI[Next.js client] --> API[QVoice route handlers]
    API --> AUTH[Application authentication]
    API --> STATE[Voice and job service]
    API --> MODEL[External model provider]
    STATE --> DB[(Application database)]
    MODEL --> STORE[Generated media storage]
```

Only the route-handler layer is included here. Authentication, persistence,
billing, actual model training, synthesis, media storage, and provider adapters
must be supplied by the host application.

## Using the routes

1. Copy `qvoice-studio/` into a Next.js App Router API directory.
2. Replace internal alias imports with implementations owned by your
   application.
3. Add server-side authentication and authorization.
4. Add durable job and model storage.
5. Connect a provider that you are legally allowed to use for consented voice
   processing.
6. Replace demonstration media URLs with controlled storage.
7. Add rate limits, audit logs, deletion workflows, and tests before exposing
   the endpoints.

## Safety requirements

Voice samples are biometric and personal data in many contexts. A production
implementation should require documented speaker consent, purpose limitation,
retention and deletion controls, access logging, abuse prevention, and a clear
policy against impersonation.

Never place provider keys or privileged application credentials in client-side
code.

## What this repository demonstrates

- typed Next.js route-handler structure;
- multipart and JSON request validation boundaries;
- separation between HTTP handlers and application services;
- modelling of asynchronous voice jobs and preview assets.

It does not demonstrate a working proprietary voice model or production-scale
training infrastructure.

## License

MIT. See [LICENSE](LICENSE).
