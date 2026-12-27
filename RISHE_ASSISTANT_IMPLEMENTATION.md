# Rishe’s Robot Assistant

Phase 1 is implemented. Phase 2 remains in [the roadmap](RISHE_ASSISTANT_ROADMAP.md).

## Using the assistant

Click the hero robot or **Ask Rishe’s robot**. Type a question or select **Voice input** and grant microphone permission. **Spoken replies** is opt-in. Browser speech support and recognition services vary by browser. Some browsers send audio to an online service.

The assistant retrieves approved portfolio passages and links to their sources. It uses keyword matching and local MiniLM embeddings. It does not generate new answers with an LLM. No OpenAI key or database is needed.

## Maintaining the knowledge base

Portfolio facts come from `src/data.ts` and `src/assistant/knowledge.ts`. Only include information intended for public display. After editing them, regenerate the embeddings.

```sh
npm run assistant:index
npm run build
```

The index is saved in `src/assistant/embeddings.ts`. Changed entries with stale fingerprints use keyword matching until the index is regenerated. The script also copies the model files into `public/models`.

## Verification

```sh
npm run assistant:test
```

The browser checks use an installed Google Chrome. To also check the production bundle, build first and set `TEST_PRODUCTION=1` in the environment before running the test.

## Hosting

Deploy the Vite build to Vercel as usual. Semantic search loads its model and WebAssembly runtime on first use, approximately 45 MB combined before compression. If loading fails or takes too long, the assistant uses keyword search. The model runs in the browser and questions are not sent to a model API.

The bundled [MiniLM model](https://huggingface.co/Xenova/all-MiniLM-L6-v2) is distributed under Apache 2.0. Its license is in `public/models/LICENSE-APACHE-2.0.txt`.
