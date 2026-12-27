# Frame — Creative Agent

## Version 1 — Live scope

- Chat workspace for image and video briefs using the fal Agent SDK.
- Streamed replies, task status, image cards and video playback.
- Clarification and approval cards for agent requests.
- Image references uploaded to fal storage.
- Browser conversation history with reopen and new conversation.
- Resume observation of an existing response after interruption.

The implementation requires a fal account with Agent access and model credits. This project has not yet completed a successful live generation with the current account. The Agent endpoint previously returned “This API key requires the AGENT preset permissions”. Resolve account access with fal or the assignment team before recording a live demo.

## Version 2 — Next priorities

1. Shared database history — recover conversations across devices.
2. Reference video and URL attachments — support more editing workflows.
3. Cost previews and budgets — help creators control spending.
4. Model selection — give experienced users control over output.
5. Saved recipes — repeat common creative tasks quickly.
6. Login and shared workspaces — support teams.
7. Audio, 3D and custom forms — expand the creative workspace.

## Setup

Requirements are Node.js 22.22 or newer, npm, and a fal key with Agent access and available credits.

```powershell
npm install
Copy-Item .env.example .env.local
```

Set the following variable in .env.local using your complete fal credential.

```env
FAL_KEY=your_complete_fal_key
```

Keep .env.local out of version control. The example file contains a placeholder only.

```powershell
npm run dev
```

Open http://localhost:3000. Choose Image or Video, enter a brief and generate. Answer any clarification or approval in the thread. Use the sidebar to reopen a conversation. The optional /image-lab page calls FLUX directly and requires separate model access.

## Project structure

- app/api/agent/route.ts streams Agent SDK responses and handles answers and observation.
- lib/fal-client.ts initializes the SDK and maps response data for the interface.
- app/hooks/useAgentChat.ts manages the conversation and reads the stream.
- lib/storage.ts stores the local conversation list and migrates the earlier single thread.
- app/component contains the chat, progress and media views.
- app/api/upload/route.ts handles image references.

## Scope and time budget

The planned 1–2 day allocation is 4 hours for the Agent request and stream, 3 hours for the chat and media views, 2 hours for history and references, and 2 hours for recovery and documentation. These are planning estimates. The application is intended for a local single-user demo. Browser storage is device specific and media URLs may expire.

## Submission

Submit the repository and one-page write-up to careers@email.gostudio.ai within five days of receiving the assignment. Ensure the repository is accessible to reviewers. A 3–5 minute demo video and live deployment are optional. Record a real generation only after Agent access works.

## References

https://fal.ai/docs/documentation/agent/sdk/quickstart

https://fal.ai/docs/documentation/agent/sdk/configuration

https://fal.ai/docs/documentation/agent/sdk/responses

https://fal.ai/docs/documentation/agent/sdk/inputs

https://fal.ai/docs/documentation/agent/sdk/media


## Public interactive preview

The /demo page runs entirely in the browser. It draws original SVG illustrations from a small set of scene templates, supports lighting choices and follow-up briefs, and lets visitors save the result. It is a guided preview of the workflow. It does not call fal or generate AI images or videos.

Run npm run dev and open http://localhost:3000/demo locally.

To share it publicly, deploy this project to a Next.js host such as Vercel. From the project directory, run the following and follow the account prompts.

    npx vercel --prod

Share the resulting production URL with /demo appended. A hosting account is required. The preview needs no fal credential. The main Agent workspace still needs fal Agent access for live generation.

See https://vercel.com/docs/frameworks/full-stack/nextjs for deployment options.
