import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

function localChatApi(): Plugin {
  return {
    name: 'local-chat-api',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '')
      for (const key of ['GEMINI_API_KEY', 'GEMINI_MODEL', 'DATABASE_URL']) {
        if (!process.env[key] && env[key]) process.env[key] = env[key]
      }
      server.middlewares.use('/api/chat', async (req, res) => {
        try {
          const buffers: Buffer[] = []
          let size = 0
          for await (const part of req) {
            size += part.length
            if (size > 16000) { res.statusCode = 413; res.end(); return }
            buffers.push(Buffer.from(part))
          }
          const request = Object.assign(req, { body: JSON.parse(Buffer.concat(buffers).toString() || '{}') })
          const response = Object.assign(res, {
            status(code: number) { res.statusCode = code; return response },
            json(body: unknown) { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(body)) },
          })
          const { default: handler } = await server.ssrLoadModule('/api/chat.ts')
          await handler(request, response)
        } catch {
          if (!res.headersSent) res.statusCode = 500
          res.end()
        }
      })
    },
  }
}

export default defineConfig({ plugins: [react(), localChatApi()] })
