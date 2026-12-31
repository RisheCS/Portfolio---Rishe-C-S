import { StrictMode, useEffect, useLayoutEffect, useState, type FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { Icon } from './Icons'
import { PortfolioLogo } from './PortfolioLogo'
import { achievement, certifications, education, experience, profile, projects, skills } from './data'
import { usePortfolioMotion } from './usePortfolioMotion'
import { transitionTheme, type Theme } from './themeTransition'
import { RobotCompanion } from './RobotCompanion'
import { AssistantPanel } from './assistant/AssistantPanel'
import { RobotPeek } from './assistant/RobotPeek'
import { RobotDock } from './assistant/RobotDock'
import type { AssistantState } from './assistant/types'
import { StarkFlight } from './StarkFlight'
import { ThemePicker } from './ThemePicker'
import { isTheme, themes } from './themes'
import './styles.css'

// Set to true to restore the academic section and its navigation link.
const showEducation = false
const navigation = [
  ['About', 'about'], ['Projects', 'projects'], ['Experience', 'experience'], ['Education', 'education'],
].filter(([, id]) => id !== 'education' || showEducation)

function Header({ theme, onThemeChange }: { theme: Theme; onThemeChange: (theme: Theme, origin: DOMRect) => void }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState('home')

  useEffect(() => {
    const onScroll = () => {
      let current = 'home'
      for (const [, id] of [...navigation, ['Contact', 'contact']]) {
        const section = document.getElementById(id)
        if (section && section.getBoundingClientRect().top <= 150) current = id
      }
      setActive(current)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="brand">
          <PortfolioLogo theme={theme} />
          <a href="#top" onClick={() => setMenuOpen(false)} aria-label="Rishe C S, back to top">Rishe <b>C S</b></a>
        </div>
        <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="main-nav" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setMenuOpen(!menuOpen)}>
          <Icon name={menuOpen ? 'close' : 'menu'} />
        </button>
        <nav id="main-nav" className={menuOpen ? 'navigation open' : 'navigation'} aria-label="Main navigation">
          {navigation.map(([label, id]) => <a key={id} href={`#${id}`} className={active === id ? 'active' : ''} aria-current={active === id ? 'location' : undefined} onClick={() => setMenuOpen(false)}>{label}</a>)}
          <a className="nav-contact" href="#contact" aria-current={active === 'contact' ? 'location' : undefined} onClick={() => setMenuOpen(false)}>Contact <Icon name="diagonal" size={16} /></a>
        </nav>
        <ThemePicker theme={theme} onChange={onThemeChange} />
      </div>
    </header>
  )
}

function Hero({ theme, onPlay, onAssistant, assistantState, assistantOpen, skipFlight }: { theme: Theme; onPlay: () => void; onAssistant: () => void; assistantState: AssistantState; assistantOpen: boolean; skipFlight: boolean }) {
  return (
    <section className="hero" id="home">
      <div className="container hero-inner">
        <div className="hero-copy">
          <div className="eyebrow"><span className="status-dot" /> Software developer · Tamil Nadu, India</div>
          <h1><span className="hero-name">Hi, I’m Rishe C S.</span><span className="hero-role">Full-Stack Developer.</span></h1>
          <p className="hero-description">I build reliable web applications, REST APIs and AI-integrated experiences with .NET, React and PostgreSQL.</p>
          <div className="hero-actions">
            <a className="button primary" href="#projects">View work <Icon name="arrow" size={19} /></a>
            <a className="button secondary" href="#contact">Let’s talk <Icon name="mail" size={18} /></a>
            <a className="button secondary" href="./rishe-cs-resume.pdf" target="_blank" rel="noreferrer">View CV <Icon name="diagonal" size={17} /></a>
            <button className="button secondary" type="button" onClick={onPlay}><Icon name="spark" size={17} /> Play flight</button>
          </div>
          <div className="hero-socials">
            <span>Find me on</span>
            <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Icon name="github" size={19} /></a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Icon name="linkedin" size={18} /></a>
          </div>
        </div>
        <RobotCompanion theme={theme} assistantState={assistantState} assistantOpen={assistantOpen} skipFlight={skipFlight} onOpen={onAssistant} />
      </div>
    </section>
  )
}

function About() {
  return <section className="about-section" id="about">
    <div className="about-intro">
      <div className="section-index"><span>01 / ABOUT ME</span><i /></div>
      <h2>Building software with <span>purpose.</span></h2>
      <p>I’m a full-stack developer who enjoys turning ideas into reliable, user-friendly applications. I work across backend APIs, frontend interfaces and databases, with a strong interest in AI integration.</p>
      <p>I value clean code, thoughtful design and continuous learning. My approach is to understand the problem, build a practical solution and make it easier to maintain over time.</p>
    </div>
    <Skills />
  </section>
}

function SectionHeading({ number, title, subtitle }: { number: string; title: string; subtitle: string }) {
  return <div className="section-heading"><div className="section-index"><span>{number}</span> <i /></div><h2>{title}</h2><p>{subtitle}</p></div>
}

function ProjectArt({ type }: { type: string }) {
  return <div className={`project-art ${type}`} aria-hidden="true">
    <svg viewBox="0 0 320 140" fill="none">
      {type === 'sign' && <>
        <rect x="105" y="21" width="110" height="98" rx="12" stroke="currentColor" strokeWidth="1.5" />
        <path d="M118 37h84M118 101h84M131 76v-16c0-5 8-5 8 0v12-22c0-5 8-5 8 0v20-26c0-5 8-5 8 0v26-20c0-5 8-5 8 0v26l7-8c5-5 12 0 8 6l-13 21h-22c-6-4-12-10-12-19Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <path d="M73 65v14m-9-10v6m18-17v28m157-21v14m-9-10v6m18-17v28" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </>}
      {type === 'forecast' && <>
        <path d="M86 106h151M98 102V33" stroke="currentColor" strokeWidth="1.5" opacity=".6" />
        <path d="M110 91 139 76 159 83 185 53 202 60 231 33" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {[[110, 91], [139, 76], [159, 83], [185, 53], [202, 60], [231, 33]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill="currentColor" />)}
        <path d="M119 103v-7m21 7V86m20 17V91m25 12V65m18 38V71m27 32V46" stroke="currentColor" strokeWidth="7" opacity=".25" />
      </>}
      {type === 'shield' && <>
        <path d="m160 20 44 16v31c0 24-19 42-44 54-25-12-44-30-44-54V36l44-16Z" stroke="currentColor" strokeWidth="2" />
        <path d="m143 68 12 12 24-27" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M83 53h19m-28 17h28m-19 17h19m116-34h19m-19 17h28m-28 17h19" stroke="currentColor" strokeWidth="1.5" opacity=".6" />
      </>}
    </svg>
  </div>
}

function Projects() {
  return <section className="content-section" id="projects">
    <SectionHeading number="02" title="Selected projects" subtitle="A selection of projects exploring accessibility, prediction and language technology." />
    <div className="project-grid">
      {projects.map((project, index) => <article className="project-card" key={project.title}>
        <ProjectArt type={project.art} />
        <div className="project-body">
          <div className="card-meta"><span>{project.category}</span><span>0{index + 1}</span></div>
          <h3>{project.title}</h3>
          <p>{project.description}</p>
          <div className="tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
          <details><summary>Project details <Icon name="arrow" size={16} /></summary><p>{project.details}</p></details>
        </div>
      </article>)}
    </div>
  </section>
}

function Experience() {
  return <section className="content-section" id="experience">
    <SectionHeading number="03" title="Experience" subtitle="Professional work across application development and deployment." />
    <div className="timeline">
      {experience.map(item => <article className="timeline-item" key={item.title}>
        <div className="timeline-dot"><Icon name="briefcase" size={17} /></div>
        <div className="experience-card">
          <div className="experience-heading"><div><h3>{item.title}</h3><span className="company">{item.company}</span></div><span className="date">{item.date}</span></div>
          <ul>{item.details.map(detail => <li key={detail}>{detail}</li>)}</ul>
          {item.tags.length > 0 && <div className="tags">{item.tags.map(tag => <span key={tag}>{tag}</span>)}</div>}
        </div>
      </article>)}
    </div>
  </section>
}

function Skills() {
  return <div className="about-skills" id="skills" aria-label="Technical skills">
    {skills.map(group => <div className="skill-group" key={group.title}>
      <h3>{group.title}</h3>
      <div className="skill-tags">{group.items.map(item => <span key={item}>{item}</span>)}</div>
    </div>)}
  </div>
}

function Education() {
  return <section className="content-section" id="education" hidden={!showEducation}>
    <SectionHeading number="05" title="Education & achievements" subtitle="Academic background and recognition." />
    <div className="education-grid">
      <article className="education-card"><span className="focus-icon"><Icon name="school" size={23} /></span><h3>{education.college}</h3><p>{education.degree}</p><div className="tags"><span>CGPA {education.cgpa}</span><span>{education.dates}</span></div><p>{education.location}</p></article>
      <article className="education-card"><span className="focus-icon"><Icon name="spark" size={23} /></span><h3>Awards & certifications</h3><p>{achievement}</p><div className="tags">{certifications.map(cert => <span key={cert}>{cert}</span>)}</div></article>
    </div>
  </section>
}

function Contact({ onPlay }: { onPlay: () => void }) {
  const [copyStatus, setCopyStatus] = useState('')
  const [draftReady, setDraftReady] = useState(false)

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopyStatus('Email copied')
    } catch {
      setCopyStatus(`Email: ${profile.email}`)
    }
  }

  function prepareEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name') ?? '').trim()
    const email = String(data.get('email') ?? '').trim()
    const message = String(data.get('message') ?? '').trim()
    if (!name || !email || !message) return
    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`)
    const body = encodeURIComponent(`${message}\n\nFrom: ${name}\nEmail: ${email}`)
    setDraftReady(true)
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`
  }

  return <section className="contact-section" id="contact">
    <div className="contact-intro">
      <div className="section-index"><span>{showEducation ? '05' : '04'} / CONNECTION</span><i /></div>
      <h2>Let’s build something <span>together.</span></h2>
      <p>Have an opportunity, a project idea or a question? Get in touch and let’s talk about it.</p>
      <div className="contact-links">
        <a className="button secondary" href={profile.github} target="_blank" rel="noreferrer"><Icon name="github" size={18} /> GitHub</a>
        <a className="button secondary" href={profile.linkedin} target="_blank" rel="noreferrer"><Icon name="linkedin" size={18} /> LinkedIn</a>
        <a className="button secondary" href={`mailto:${profile.email}`}><Icon name="mail" size={18} /> Email</a>
        <button className="button secondary" type="button" onClick={copyEmail}><Icon name={copyStatus === 'Email copied' ? 'check' : 'copy'} size={18} /> Copy email</button>
      </div>
      <p className="form-status" role="status">{copyStatus}</p>
    </div>
    <form className="contact-form" onSubmit={prepareEmail}>
      <label htmlFor="contact-name">Full name</label>
      <input id="contact-name" name="name" placeholder="Your name" autoComplete="name" required maxLength={100} />
      <label htmlFor="contact-email">Email address</label>
      <input id="contact-email" name="email" type="email" placeholder="you@example.com" autoComplete="email" required maxLength={254} />
      <label htmlFor="contact-message">Message</label>
      <textarea id="contact-message" name="message" placeholder="What would you like to discuss?" rows={5} required maxLength={3000} />
      <button className="button primary" type="submit">Prepare email <Icon name="arrow" size={19} /></button>
      <p className="form-note">Opens your email app with the message ready to send.</p>
      {draftReady && <p className="form-status" role="status">Your email draft is ready in your email app. You can also email {profile.email} directly.</p>}
    </form>
    <button className="flight-launch" type="button" onClick={onPlay}><Icon name="spark" size={16} /> Play Stark Flight</button>
  </section>
}

function App() {
  usePortfolioMotion()
  const [gameOpen, setGameOpen] = useState(false)
  const [assistantOpen, setAssistantOpen] = useState(false)
  const [openSource, setOpenSource] = useState<'hero' | 'dock'>('hero')
  const [assistantState, setAssistantState] = useState<AssistantState>('idle')
  const [panelReady, setPanelReady] = useState(false)
  const [peekReady, setPeekReady] = useState(false)
  useEffect(() => {
    if (!assistantOpen) { setPanelReady(false); setPeekReady(false); return }
    if (openSource === 'dock' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPanelReady(true)
      setPeekReady(true)
      return
    }
    setPanelReady(false)
    setPeekReady(false)
    // Show chatbot when flying robot reaches the green/yellow intersection (~67% of 3800ms)
    const panelTimer = window.setTimeout(() => setPanelReady(true), 2550)
    const peekTimer = window.setTimeout(() => setPeekReady(true), 3850)
    return () => {
      window.clearTimeout(panelTimer)
      window.clearTimeout(peekTimer)
    }
  }, [assistantOpen, openSource])
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem('portfolio-theme')
      if (saved === 'rose') return 'terracotta'
      return isTheme(saved) ? saved : 'dark'
    }
    catch { return 'dark' }
  })
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themes.find(option => option.id === theme)!.background)
    try { localStorage.setItem('portfolio-theme', theme) } catch { /* Storage may be unavailable. */ }
  }, [theme])
  function changeTheme(next: Theme, origin: DOMRect) {
    transitionTheme(next, origin, () => {
      document.documentElement.dataset.theme = next
      flushSync(() => setTheme(next))
    })
  }
  return <>
    <a className="skip-link" href="#main">Skip to content</a><div id="top" />
    <Header theme={theme} onThemeChange={changeTheme} />
    <main id="main">
      <Hero theme={theme} onPlay={() => { setAssistantOpen(false); setGameOpen(true) }} onAssistant={() => { setOpenSource('hero'); setAssistantOpen(true) }} assistantState={assistantState} assistantOpen={assistantOpen} skipFlight={openSource === 'dock'} />
      <div className="container sections"><About /><Projects /><Experience /><Education /><Contact onPlay={() => { setAssistantOpen(false); setGameOpen(true) }} /></div>
    </main>
    <footer className="footer"><div className="container footer-inner"><span>© {new Date().getFullYear()} Rishe C S</span><a href="#top">Back to top ↑</a></div></footer>
    {!assistantOpen && !gameOpen && <RobotDock theme={theme} hidden={assistantOpen || gameOpen} onOpen={() => { setOpenSource('dock'); setAssistantOpen(true) }} />}
    {assistantOpen && <>
      {peekReady && <RobotPeek speaking={assistantState === 'speaking'} theme={theme} />}
      <div className={`assistant-panel-wrap${panelReady ? ' is-ready' : ''}`}>
        <AssistantPanel state={assistantState} onClose={() => setAssistantOpen(false)} onState={setAssistantState} />
      </div>
    </>}
    {gameOpen && <StarkFlight onClose={() => setGameOpen(false)} />}
  </>
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
