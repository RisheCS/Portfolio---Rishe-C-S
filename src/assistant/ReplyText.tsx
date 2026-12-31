import type { ReactNode } from 'react'

export function replyForSpeech(text: string) {
  return text.replace(/\[([^\]]+)\]\([^\s)]+\)/g, '$1')
    .replace(/^\s*(?:#{1,6}\s+|[-*+]\s+|\d+[.)]\s+)/gm, '')
    .replace(/\*\*|__|`{1,3}|\*/g, '').trim()
}

// Render a small Markdown subset as React elements. Raw HTML stays plain text.
function inline(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*[^*\n]+\*\*|__[^_\n]+__|`[^`\n]+`|\*[^*\n]+\*|\[[^\]\n]+\]\([^\s)]+\))/g)
  return tokens.map((token, index) => {
    if ((token.startsWith('**') && token.endsWith('**')) || (token.startsWith('__') && token.endsWith('__'))) return <strong key={index}>{token.slice(2, -2)}</strong>
    if (token.startsWith('`') && token.endsWith('`')) return <code key={index}>{token.slice(1, -1)}</code>
    if (token.startsWith('*') && token.endsWith('*')) return <em key={index}>{token.slice(1, -1)}</em>
    const link = token.match(/^\[([^\]]+)\]\(([^\s)]+)\)$/)
    if (link) {
      const [, label, href] = link
      if (/^https?:\/\//i.test(href)) return <a key={index} href={href} target="_blank" rel="noreferrer">{label}</a>
      if (/^#[\w-]+$/.test(href)) return <a key={index} href={href}>{label}</a>
      return <span key={index}>{label}</span>
    }
    return token
  })
}

export function ReplyText({ text }: { text: string }) {
  const lines = text.replace(/\r\n/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i].trim()
    if (!line) { i++; continue }
    if (line.startsWith('```')) {
      const code: string[] = []; i++
      while (i < lines.length && !lines[i].trim().startsWith('```')) code.push(lines[i++])
      if (i < lines.length) i++
      blocks.push(<pre key={i}><code>{code.join('\n')}</code></pre>); continue
    }
    const heading = line.match(/^#{1,6}\s+(.+)$/)
    if (heading) { blocks.push(<div className="reply-heading" key={i++}>{inline(heading[1])}</div>); continue }
    const bullet = /^(?:[-*+]\s+|\d+[.)]\s+)/
    if (bullet.test(line)) {
      const ordered = /^\d+[.)]\s+/.test(line)
      const items: ReactNode[] = []
      while (i < lines.length && bullet.test(lines[i].trim())) {
        items.push(<li key={i}>{inline(lines[i].trim().replace(bullet, ''))}</li>); i++
      }
      blocks.push(ordered ? <ol key={i}>{items}</ol> : <ul key={i}>{items}</ul>); continue
    }
    const paragraph: string[] = [line]; i++
    while (i < lines.length && lines[i].trim() && !bullet.test(lines[i].trim()) && !/^#{1,6}\s|^```/.test(lines[i].trim())) paragraph.push(lines[i++].trim())
    blocks.push(<p key={i}>{inline(paragraph.join(' '))}</p>)
  }
  return <div className="reply-text">{blocks}</div>
}
