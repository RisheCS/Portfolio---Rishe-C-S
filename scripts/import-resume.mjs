import { readFile } from 'node:fs/promises'
import { PDFParse } from 'pdf-parse'
import pg from 'pg'

if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL in your environment or .env.local first.')
const parser = new PDFParse({ data: await readFile(process.argv[2] || 'public/rishe-cs-resume.pdf') })
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
try {
  const { pages } = await parser.getText()
  const chunks = []
  for (const page of pages) {
    // Remove phone numbers before sending résumé excerpts to the model.
    const words = page.text.replace(/(?:\+\d{1,3}[\s-]?)?\b\d{10}\b/g, '[phone removed]').replace(/\s+/g, ' ').trim().split(' ')
    for (let i = 0; i < words.length; i += 130) {
      const content = words.slice(i, i + 160).join(' ').trim()
      if (content) chunks.push({ content, page: page.num })
    }
  }
  if (!chunks.length) throw new Error('No text found in the résumé PDF.')
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await client.query('CREATE TABLE IF NOT EXISTS resume_chunks (id SERIAL PRIMARY KEY, page INTEGER, content TEXT NOT NULL)')
    await client.query('DELETE FROM resume_chunks')
    for (const chunk of chunks) await client.query('INSERT INTO resume_chunks (page, content) VALUES ($1, $2)', [chunk.page, chunk.content])
    await client.query('COMMIT')
    console.log(`Imported ${chunks.length} résumé excerpts.`)
  } catch (error) { await client.query('ROLLBACK'); throw error }
  finally { client.release() }
} finally { await parser.destroy(); await pool.end() }
