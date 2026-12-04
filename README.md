# LiveKit Activation Assistant

An independent LiveKit voice AI demo and product-led growth case study by Matthew Shelton. The assistant guides developers through their first Cloud project, a local voice test and a verified deployment.

## Implementation

- The public voice path uses a managed LiveKit Cloud Agent Builder deployment with the official Embed Widget. LiveKit Inference handles AssemblyAI speech recognition, Gemma 4 31B and Fish Audio speech synthesis. This path requires only a public agent identifier in Vercel.
- `agent/` contains a Python SDK implementation adapted from [LiveKit’s official Python starter](https://github.com/livekit-examples/agent-starter-python). It holds the onboarding instructions, inference pipeline, named dispatch and deployment container.
- `web/app/` contains the Next.js experience, onboarding audit and three growth experiments. The metrics and events are proposals. The demo does not collect experiment data.
- The site has an optional custom SDK voice client and room token endpoint, disabled by default. Review API rate limits before enabling this path publicly.

## Run or deploy the website

1. Use Node.js 22 or later. In `web/`, copy `.env.example` to `.env.local`.
2. Set `LIVEKIT_EMBED_AGENT_ID` to your deployed Cloud agent’s ID. In LiveKit, enable the Embed Widget and allow only the exact origin you’ll use. The local origin is `http://localhost:3000`.
3. Run `npm install`, followed by `npm run dev`. For a production check run `npm run build`.
4. Import the repository into a Vercel Hobby project, choose `web/` as the root directory, set the same widget ID as a production environment variable and allow the production domain on LiveKit. Keep camera and screen sharing disabled.
5. Open the production page in a fresh browser session. Click the voice widget, allow the microphone, and ask about an agent that fails to join a connected room. Verify that the agent replies with context-specific troubleshooting.

## Run or deploy the SDK version

Install [uv](https://docs.astral.sh/uv/) and the [LiveKit CLI](https://docs.livekit.io/reference/developer-tools/livekit-cli/). Run the following in `agent/`.

```sh
lk cloud auth
lk app env --write --destination .env.local
uv sync
uv run python src/agent.py download-files
uv run python src/agent.py dev
```

Use Agent Console in the same project and target the `activation-assistant` dispatch name. After a successful local voice turn, stop the worker and run `lk agent create` from `agent/`. Check the deployment logs, open a fresh Console room and verify a spoken reply from the deployed worker.

To use the custom SDK voice interface locally, leave the widget ID blank in `web/.env.local`, set `LIVEKIT_SDK_ENABLED=true` and add your Cloud URL, key and secret as server-only variables. The endpoint grants a short-lived token limited to one unique room with microphone publishing. The browser caps its own calls at three minutes. For a public SDK deployment, add edge rate limiting and a server-side session cap first. Never commit credentials.

## References

- [Voice AI quickstart](https://docs.livekit.io/agents/start/voice-ai/)
- [Agent deployment quickstart](https://docs.livekit.io/deploy/agents/quickstart/)
- [Agent Embed Widget](https://docs.livekit.io/agents/start/embed/)
- [Cloud quotas and limits](https://docs.livekit.io/deploy/admin/quotas-and-limits/)
