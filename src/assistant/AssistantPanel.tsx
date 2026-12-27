import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Icon } from '../Icons'
import { retrieve, type AssistantAnswer } from './retrieval'
import { getRecognition, type BrowserRecognition } from './speech'
import type { AssistantState } from './types'
import './assistant.css'

type Message = { role: 'user'; text: string } | { role: 'assistant'; answer: AssistantAnswer }
const suggestions = ['What are Rishe’s skills?', 'Tell me about his projects', 'What is his work experience?']
const welcome: AssistantAnswer = {
  text: 'Hi! I’m Rishe’s portfolio assistant. Ask me about his skills, projects, experience or contact details.',
  sources: [],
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
    const utterance = new SpeechSynthesisUtterance(text)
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
    let vector: number[] | undefined
    // A slow or unavailable model never blocks the keyword fallback indefinitely.
    let timer: ReturnType<typeof setTimeout> | undefined
    try {
      vector = await Promise.race([
        import('./semantic').then(m => m.embedQuestion(question)),
        new Promise<undefined>(resolve => { timer = setTimeout(() => resolve(undefined), 8000) }),
      ])
    } catch { /* Keyword retrieval remains available offline. */ }
    finally { if (timer) clearTimeout(timer) }
    if (!active.current) { searching.current = false; return }
    const answer = retrieve(question, vector)
    setMessages(prev => [...prev, { role: 'assistant', answer }])
    setBusy(false); searching.current = false; onState('idle')
    if (!vector) setNotice('Using keyword search while semantic search is unavailable or loading.')
    speak(answer.text)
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
      <div className="assistant-avatar" aria-hidden="true"><i /><i /><span className="assistant-avatar-mouth" /></div>
      <div><span className="assistant-eyebrow">{state === 'speaking' ? 'ROBOT SPEAKING' : 'PORTFOLIO ASSISTANT'}</span><h2>Rishe’s Robot</h2></div>
      <button type="button" className="assistant-icon" onClick={onClose} aria-label="Close assistant"><Icon name="close" size={18} /></button>
    </header>
    <div className="assistant-messages" role="log" aria-live="polite" aria-relevant="additions">
      {messages.map((message, i) => <div key={i} className={`assistant-message ${message.role}`}>
        <span className="assistant-author">{message.role === 'user' ? 'You' : 'Robot'}</span>
        <p>{message.role === 'user' ? message.text : message.answer.text}</p>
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
      <p className="assistant-privacy">Microphone is opt-in. Your browser may use an online speech service. Semantic search loads a local model on first use (about 45 MB).</p>
    </form>
  </section>
}
