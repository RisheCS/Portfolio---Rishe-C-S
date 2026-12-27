# Rishe’s Robot Assistant Roadmap

## Scope

Build a portfolio-aware assistant for the existing theme robots. Visitors can type or use their microphone, receive answers linked to portfolio sections, and optionally hear replies. Keep Stark Flight unchanged. Admin Studio remains a separate future project.

## Phase 1 — Retrieval and browser voice

**Goal** — Deliver a useful assistant without OpenAI, paid generation, or a required database. This is retrieval-based question answering. Full retrieval-augmented generation adds a language model in Phase 2.

| Checkpoint | Work | Done when |
| --- | --- | --- |
| 1. Knowledge | Organize approved public resume facts, projects, skills, experience and contact links. Reuse portfolio data where possible. | Each answer has a stable ID and source link. Private information is excluded. |
| 2. Retrieval | Add keyword matching and semantic search using a small embedding model. Combine scores and set a relevance threshold. | Paraphrases find the right content. Unrelated queries fall back safely. |
| 3. Answers | Return curated answers or relevant passages with links. Ask for clarification when a question is ambiguous. | Answers stay grounded in approved facts and do not invent qualifications. |
| 4. Chat | Make each theme robot open the same responsive chat panel. Support keyboard navigation, close and focus return. | Text chat works on desktop and mobile. Source links navigate correctly. |
| 5. Voice input | Use browser speech recognition where supported. Request microphone access only after a visitor action. | Denied permission and unsupported browsers show a clear message and preserve text chat. |
| 6. Voice output | Add opt-in browser speech synthesis with stop and mute controls. | Replies can be read aloud and stop when the panel closes. |
| 7. Animation | Add idle, listening, searching and speaking states to each robot. | Visual states track actual assistant events and respect reduced motion. |
| 8. Validation | Test retrieval, privacy, mobile layout, voice errors and theme switching. | Representative questions pass and Stark Flight remains unchanged. |
| 9. Deployment | Run the production build and verify on Vercel over HTTPS. | Chat works without API keys or a database. Model assets load within acceptable limits. |

### Phase 1 architecture

```text
Text / microphone → transcript → hybrid retrieval → approved portfolio content
                                               → answer + source links
                                               → optional spoken reply + robot state
```

Precompute document embeddings when content changes. Query embeddings must use the same model and preprocessing. Load the semantic model on demand and retain keyword search if loading fails. Browser speech availability varies and some browsers send audio to an online recognition service. Explain this before microphone use.

### Phase 1 acceptance checklist

- [ ] “What technologies does Rishe use?” retrieves skills.
- [ ] “Which projects use AI?” retrieves relevant projects.
- [ ] “Tell me about his experience” retrieves experience.
- [ ] Unknown questions receive a clear fallback.
- [ ] Microphone starts only after an explicit action and permission.
- [ ] Speech can be stopped or muted, and text chat remains available.
- [ ] Robot states, themes, keyboard navigation and mobile layout work.
- [ ] Production build passes and Stark Flight is unaffected.

**Decision gate** — Review answer accuracy, model loading time and voice quality before starting Phase 2.

## Phase 2 — Optional OpenAI generation

**Goal** — Add conversational answers and follow-up questions while retaining Phase 1 retrieval and its fallback.

| Checkpoint | Work | Done when |
| --- | --- | --- |
| 1. Secure backend | Add a Vercel server endpoint and store the OpenAI key in server environment variables. | No secret appears in the browser bundle or repository. |
| 2. Generation | Send the question and retrieved approved passages to the model. Require source references and uncertainty when evidence is missing. | Answers remain grounded and sources resolve to portfolio sections. |
| 3. Streaming | Stream responses to the chat panel and support cancellation. | Text appears progressively and closing the panel stops the request. |
| 4. Follow-ups | Include bounded conversation context and retrieve again for each question. | “Tell me more about that project” resolves correctly or asks for clarification. |
| 5. Safety | Treat visitor input and retrieved text as untrusted. Limit scope to portfolio questions. | Prompt-injection attempts cannot expose secrets or override the assistant’s scope. |
| 6. Usage controls | Add server-side input limits, durable rate limiting and usage monitoring. Configure spending alerts. | Abuse and cost controls work across serverless instances. |
| 7. Voice review | Keep browser speech or evaluate a paid voice upgrade separately. | The chosen voice meets quality, privacy and cost expectations. |
| 8. Deployment | Test deployed endpoints, timeouts, quota failures and retrieval-only fallback. | Chat remains useful when generation is unavailable. |

### Phase 2 architecture

```text
Text / voice → retrieval → approved passages → server-side OpenAI request
             → grounded answer + source links → text / optional speech
             → retrieval-only fallback if generation fails
```

## Architecture decisions

- Keep retrieval, answer formatting, voice and robot state in separate modules.
- A database is optional for portfolio content. Revisit storage for Admin Studio or persistent history. Distributed rate limiting may require a managed store in Phase 2.
- Never place an API key in a Vite client environment variable.
- Avoid storing transcripts by default. Define consent and retention before adding history.
- OpenAI usage is billed separately from hosting. Set limits and review current pricing before enabling generation.

## References

- [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API)
- [Transformers.js](https://huggingface.co/docs/transformers.js/index)
- [Retrieval and RAG](https://docs.langchain.com/oss/python/deepagents/retrieval)
- [Vercel Functions limits](https://vercel.com/docs/functions/limitations)
- [OpenAI API pricing](https://platform.openai.com/pricing/)
