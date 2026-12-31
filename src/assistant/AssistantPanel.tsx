import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Icon } from '../Icons'
import { retrieve, type AssistantAnswer } from './retrieval'
import { getRecognition, type BrowserRecognition } from './speech'
import { ReplyText, replyForSpeech } from './ReplyText'
import type { AssistantState } from './types'
import './assistant.css'

type Message = { role: 'user'; text: string } | { role: 'assistant'; answer: AssistantAnswer }
const suggestions = ['What are your skills?', 'Tell me about your projects', 'What is your work experience?']
const welcome: AssistantAnswer = {
  text: 'Hi! I’m Rishe’s portfolio assistant. Ask me about his skills, projects, career or contact details, and I’ll answer from his perspective.',
  sources: [],
}

function firstPersonFallback(text: string) {
  return text
    .replace(/Rishe’s /g, 'My ')
    .replace(/Rishe's /g, 'My ')
    .replace(/Rishe C S is a /g, 'I’m a ')
    .replace(/\. He works /g, '. I work ')
    .replace(/Contact Rishe at /g, 'Contact me at ')
    .replace(/His GitHub is /g, 'My GitHub is ')
    .replace(/ and LinkedIn is /g, ' and my LinkedIn is ')
    .replace(/the portfolio contact form/g, 'my portfolio contact form')
}

export function AssistantPanel({ onClose, onState, state }: { onClose: () => void; onState: (state: AssistantState) => void; state: AssistantState }) {
  const [messages, setMessages] = useState<Message[]>([{ role: 'assistant', answer: welcome }])
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [listening, setListening] = useState(false)
  const [voice, setVoice] = useState(false)
  const [notice, setNotice] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const end = useRef<HTMLDivElement>(null)
  const recognition = useRef<BrowserRecognition | null>(null)
  const active = useRef(true)
  const searching = useRef(false)
  const request = useRef<AbortController | null>(null)
  const voiceEnabled = useRef(false)
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    active.current = true
    const previous = document.activeElement as HTMLElement | null
    input.current?.focus()
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close.current() }
    window.addEventListener('keydown', key)
    return () => {
      active.current = false
      request.current?.abort()
      if (recognition.current) { recognition.current.onend = null; recognition.current.onerror = null; recognition.current.onresult = null; recognition.current.abort(); recognition.current = null }
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
      window.removeEventListener('keydown', key)
      onState('idle')
      previous?.focus()
    }
  }, [onState])
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }) }, [messages, busy])

  function speak(text: string) {
    if (!voiceEnabled.current || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(replyForSpeech(text))
    utterance.lang = 'en-IN'
    utterance.onstart = () => { if (active.current) onState('speaking') }
    const done = () => { if (active.current) onState('idle') }
    utterance.onend = done; utterance.onerror = done
    window.speechSynthesis.speak(utterance)
  }
  function stopListening() {
    if (recognition.current) {
      recognition.current.onresult = null; recognition.current.onend = null; recognition.current.onerror = null
      recognition.current.abort(); recognition.current = null
    }
    setListening(false); onState('idle')
  }
  async function send(value: string) {
    const question = value.trim().slice(0, 500)
    if (!question || searching.current) return
    searching.current = true
    stopListening()
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    setNotice(''); setDraft(''); setBusy(true); onState('searching')
    setMessages(prev => [...prev, { role: 'user', text: question }])
    let streamed = false
    const controller = new AbortController()
    request.current = controller
    try {
      const response = await fetch('/api/chat', {
        method: 'POST', signal: controller.signal, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, history: messages.slice(1).slice(-6).map(message => ({ role: message.role, text: message.role === 'user' ? message.text : message.answer.text })) }),
      })
      if (!response.ok || !response.body) throw new Error('Chat API unavailable')
      const encodedSources = response.headers.get('X-Assistant-Sources') || ''
      const candidates = encodedSources ? JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(encodedSources), char => char.charCodeAt(0)))) as AssistantAnswer['sources'] : []
      setMessages(prev => [...prev, { role: 'assistant', answer: { text: '', sources: [] } }])
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
      let buffer = '', fullText = ''
      while (true) {
        const { value: chunk, done } = await reader.read()
        if (done) break
        buffer += chunk
        const events = buffer.split('\n\n'); buffer = events.pop() || ''
        for (const event of events) {
          const line = event.split('\n').find(item => item.startsWith('data: '))
          if (line === 'data: [ERROR]') throw new Error('Stream interrupted')
          if (!line || line === 'data: [DONE]') continue
          const item = JSON.parse(line.slice(6)) as { text?: string }
          if (!item.text) continue
          fullText += item.text; streamed = true
          const display = fullText.replace(/\[S\d+\]/g, '').replace(/\[S?\d*$/, '').trimEnd()
          setMessages(prev => { const next = [...prev]; const last = next[next.length - 1]; if (last?.role === 'assistant') next[next.length - 1] = { role: 'assistant', answer: { ...last.answer, text: display } }; return next })
        }
      }
      if (!streamed) throw new Error('Empty assistant response')
      const cited = [...new Set([...fullText.matchAll(/\[S(\d+)\]/g)].map(match => Number(match[1]) - 1))]
      const sources = cited.map(index => candidates[index]).filter(Boolean)
      const display = fullText.replace(/\[S\d+\]/g, '').replace(/ +([.,;:!?])/g, '$1').trim()
      if (!display) throw new Error('Empty assistant response')
      if (active.current) {
        setMessages(prev => { const next = [...prev]; const last = next[next.length - 1]; if (last?.role === 'assistant') next[next.length - 1] = { role: 'assistant', answer: { text: display, sources } }; return next })
        speak(display)
      }
    } catch {
      if (!active.current) { searching.current = false; return }
      const previousUser = [...messages].reverse().find(message => message.role === 'user')
      const contextual = /^(yes|sure|okay|ok|please|more|tell me more|explain more|go on|continue)[.!? ]*$/i.test(question)
      const answer = retrieve(contextual && previousUser?.role === 'user' ? previousUser.text : question)
      answer.text = firstPersonFallback(answer.text)
      setMessages(prev => {
        const next = [...prev]
        if (next[next.length - 1]?.role === 'assistant') next.pop()
        return [...next, { role: 'assistant', answer }]
      })
      setNotice('AI replies are unavailable right now. Showing the portfolio search result instead.')
      speak(answer.text)
    } finally {
      if (request.current === controller) request.current = null
      if (active.current) { setBusy(false); onState('idle') }
      searching.current = false
    }
  }
  function toggleMic() {
    if (listening) { stopListening(); return }
    const Recognition = getRecognition()
    if (!Recognition) { setNotice('Voice input is unavailable in this browser. You can still type your question.'); return }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    const rec = new Recognition()
    recognition.current = rec
    rec.lang = 'en-IN'; rec.continuous = false; rec.interimResults = true
    rec.onresult = e => {
      let interim = '', final = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript
        else interim += e.results[i][0].transcript
      }
      setDraft(final || interim)
      if (final.trim()) void send(final)
    }
    rec.onerror = e => {
      setNotice(e.error === 'not-allowed' || e.error === 'service-not-allowed'
        ? 'Microphone permission was denied. You can still type your question.'
        : 'Voice input stopped. Try again or type your question.')
      setListening(false); onState('idle')
    }
    rec.onend = () => { if (recognition.current === rec) recognition.current = null; setListening(false); onState('idle') }
    try {
      setNotice(''); rec.start(); setListening(true); onState('listening')
    } catch {
      recognition.current = null; setListening(false); onState('idle')
      setNotice('Could not start the microphone. Please check browser permissions.')
    }
  }
  function toggleVoice() {
    if (!('speechSynthesis' in window)) { setNotice('Spoken replies are unavailable in this browser.'); return }
    const next = !voiceEnabled.current
    voiceEnabled.current = next; setVoice(next)
    if (!next) { window.speechSynthesis.cancel(); if (!listening && !busy) onState('idle') }
    else if (!listening && !busy) {
      const latest = [...messages].reverse().find(message => message.role === 'assistant')
      if (latest?.role === 'assistant') speak(latest.answer.text)
    }
  }
  function submit(e: FormEvent) { e.preventDefault(); void send(draft) }

  return <section className="assistant-panel" data-assistant-state={state} role="dialog" aria-modal="false" aria-label="Rishe’s robot assistant">
    <header className="assistant-header">
      <div className="assistant-avatar" aria-hidden="true"><i /><i /></div>
      <div><span className="assistant-eyebrow">{state === 'speaking' ? 'ROBOT SPEAKING' : 'PORTFOLIO ASSISTANT'}</span><h2>Rishe’s Robot</h2></div>
      <button type="button" className="assistant-icon" onClick={onClose} aria-label="Close assistant"><Icon name="close" size={18} /></button>
    </header>
    <div className="assistant-messages" role="log" aria-live="polite" aria-relevant="additions">
      {messages.map((message, i) => <div key={i} className={`assistant-message ${message.role}`}>
        <span className="assistant-author">{message.role === 'user' ? 'You' : 'Robot'}</span>
        {message.role === 'user' ? <p>{message.text}</p> : <ReplyText text={message.answer.text} />}
        {message.role === 'assistant' && message.answer.sources.length > 0 && <div className="assistant-sources">
          {message.answer.sources.map(source => <a key={source.title} href={source.href}
            {...(source.href.endsWith('.pdf') ? { target: '_blank', rel: 'noreferrer' } : { onClick: onClose })}>{source.title} ↗</a>)}
        </div>}
      </div>)}
      {busy && <div className="assistant-message assistant"><span className="assistant-author">Robot</span><p>Searching the portfolio…</p></div>}
      <div ref={end} />
    </div>
    {messages.length === 1 && <div className="assistant-suggestions">
      {suggestions.map(s => <button type="button" key={s} onClick={() => void send(s)}>{s}</button>)}
    </div>}
    <form className="assistant-form" onSubmit={submit}>
      {notice && <p className="assistant-notice" role="status">{notice}</p>}
      <div className="assistant-input-row">
        <input ref={input} value={draft} onChange={e => setDraft(e.target.value)} maxLength={500} placeholder="Ask about Rishe…" aria-label="Your question" />
        <button className="assistant-send" type="submit" disabled={busy || !draft.trim()}>Send</button>
      </div>
      <div className="assistant-options">
        <button type="button" onClick={toggleMic} disabled={busy} aria-pressed={listening}>{listening ? 'Stop listening' : '🎙 Voice input'}</button>
        <button type="button" onClick={toggleVoice} aria-pressed={voice}>Spoken replies {voice ? 'on' : 'off'}</button>
      </div>
      <p className="assistant-privacy">AI replies send your question and recent chat to Google Gemini. Microphone is opt-in and may use an online speech service.</p>
    </form>
  </section>
}
