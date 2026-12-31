# Gemini portfolio assistant

The React chat panel streams replies from `/api/chat`. The Node function retrieves résumé excerpts from PostgreSQL and uses the portfolio knowledge in `src/assistant/knowledge.ts`. Gemini receives the question, recent chat turns and portfolio evidence. When the API is unavailable, the panel uses the existing local search.

## Configure locally

1. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/api-keys). Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY` there.
2. Create a PostgreSQL database, for example on Neon or Supabase. Set `DATABASE_URL` to its TLS connection string in `.env.local`. Use the provider's pooled connection string if available.
3. Run `npm run assistant:import-resume` from the project directory. This replaces the `resume_chunks` table contents with excerpts from `public/rishe-cs-resume.pdf`. You can pass a different PDF path after `--`.
4. Run `npm run dev` and open the Vite URL. The development server handles `/api/chat` locally.

The import removes common ten-digit phone numbers from stored excerpts. Review the PDF for other private details before importing. The publicly served PDF remains unchanged. Reimport after changing the résumé.

## Deploy on Vercel

Import the repository with the project root set to `Portfolio---Rishe-C-S` if the repository contains that directory. Select Vite and use `npm run build` with output `dist`. Add `GEMINI_API_KEY`, `DATABASE_URL` and optionally `GEMINI_MODEL` in Vercel Environment Variables. Deploy the project. The `api/chat.ts` file provides the function route.

The default model is `gemini-3.5-flash-lite`. Check the model's current availability and quota in AI Studio. Free tier requests may be used to improve Google products. Inform visitors that their questions are sent to Gemini. Do not put secrets in variables beginning with `VITE_`.

The database stores only résumé excerpts. Chat history stays in the browser and is sent with each request for follow-ups. Configure a durable request limit at the hosting layer before opening the chatbot to heavy public traffic.
