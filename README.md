# QVoice Create Studio

A compact set of **Next.js API route examples** extracted from a larger AI voice and creative-production system.

The repository demonstrates how a product can coordinate voice-model jobs, preview generation, campaign voice drops, and structured advertising concepts behind a typed HTTP API. Proprietary infrastructure, authentication, persistence, and external provider integrations are intentionally not included.

## What this repository shows

- server-side Next.js route handlers written in TypeScript,
- organisation-scoped request handling,
- structured AI output for advertising concepts,
- validation and predictable JSON responses,
- voice-training and generation job orchestration,
- separation between API routes and internal service modules,
- safe use of environment-based configuration.

## Included endpoints

| Route | Responsibility |
| --- | --- |
| `train/route.ts` | Validates an uploaded sample and creates a voice-training job. |
| `generate/route.ts` | Creates a preview-generation job for a selected voice model. |
| `drop/route.ts` | Records short campaign-ready voice drops. |
| `ad/route.ts` | Produces a structured advertising concept with script, shots, and CTA. |
| `voices/route.ts` | Returns the organisation's available models, jobs, and creative assets. |
| `demo/route.ts` | Exposes a static demonstration asset for product previews. |

## Architecture

```mermaid
flowchart LR
    Client[Web or mobile client] --> API[Next.js route handlers]
    API --> Auth[Organisation context]
    API --> AI[LLM provider adapter]
    API --> Store[Internal job and asset store]
    AI --> API
    Store --> API
    API --> Client
```

The public code depends on internal modules such as authentication, provider adapters, pricing rules, and persistence. Those modules are deliberately omitted, so this repository should be treated as a **portfolio code sample**, not a standalone production deployment.

## Integration outline

To adapt the routes inside another Next.js application:

1. Place them under `app/api/qvoice-studio/`.
2. Implement the referenced authentication and storage adapters.
3. Connect a supported voice or LLM provider on the server side.
4. Configure provider credentials through environment variables.
5. Add rate limiting, consent handling, retention rules, and audit logs before accepting real voice samples.

Never expose provider credentials in client-side code or commit them to Git.

## Engineering considerations

Voice systems process sensitive biometric-like material. A production implementation should include explicit consent, deletion and retention controls, access logging, tenant isolation, abuse prevention, and a clear policy for generated content.

The sample routes also use demonstration media URLs in places where a production service would return provider-generated assets.

## Status

**Portfolio extraction / reference implementation.** The complete application and commercial infrastructure remain private.

## License

MIT — see [LICENSE](LICENSE).
