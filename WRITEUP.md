# Frame — Product Engineering write-up

## Version 1 — Live scope

Chat briefs for images and videos, streamed replies and task status, media cards, clarification and approval forms, image references, local conversation history and response observation recovery.

## Version 2 — Next

1. Shared history — continue work across devices.
2. Video and URL references — support more editing inputs.
3. Budgets — make generation costs visible.
4. Model selection — control the output characteristics.
5. Recipes — repeat successful workflows.
6. Accounts and collaboration — share workspaces.
7. Audio, 3D and forms — expand the available workflows.

## User problem and decisions

A creator needs to turn an idea into media and understand what is happening while a generation runs. Frame places the brief, agent activity, questions and results in one thread. The output selector makes the intended media clear. Image references support visual iteration. A conversation list lets users return to prior work.

The SDK streams response snapshots through the Next.js server. The browser replaces the current assistant state on each snapshot. Conversation IDs connect follow-ups and response IDs allow observation to resume. Local storage keeps the demo small and preserves the current browser's history.

## Trade-offs and learning

The focused scope leaves collaboration, durable storage and model controls for later. The agent handles model selection. The SDK is in alpha, so response formats and access requirements can change. A provider access error can block generation even while the interface works. The current account has reported an AGENT preset error, and a successful live generation remains to be confirmed.

The key product lesson is that visible progress and recovery are part of the generation experience. The next step is to confirm Agent access and capture a real end-to-end run before submission.

