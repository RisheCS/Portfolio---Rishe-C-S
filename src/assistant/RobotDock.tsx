import { useEffect, useRef, useState } from 'react'
import { AuricRobot3D } from '../AuricRobot3D'
import { IronRobot } from '../IronRobot'
import { RobotVariant } from '../RobotVariant'
import { RobotBlinkEyes } from '../RobotBlinkEyes'
import type { Theme } from '../themes'

const SLEEP_AFTER_MS = 20000
const WAKE_ANIM_MS = 650

export function RobotDock({ theme, hidden, onOpen }: { theme: Theme; hidden: boolean; onOpen: () => void }) {
  const [visible, setVisible] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [sleeping, setSleeping] = useState(false)
  const [waking, setWaking] = useState(false)
  const wakeTimer = useRef<number | null>(null)

  useEffect(() => {
    const heroRobot = document.querySelector('.robot-stage')
    if (!heroRobot || typeof IntersectionObserver === 'undefined') {
      const onScroll = () => setVisible(window.scrollY > 360)
      onScroll()
      window.addEventListener('scroll', onScroll, { passive: true })
      return () => window.removeEventListener('scroll', onScroll)
    }

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 120),
      { threshold: 0.08 },
    )
    observer.observe(heroRobot)
    return () => observer.disconnect()
  }, [])

  // Sleep after 20s of inactivity while docked
  useEffect(() => {
    if (!visible || hidden || sleeping || waking) return
    let timer = window.setTimeout(() => setSleeping(true), SLEEP_AFTER_MS)
    const reset = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setSleeping(true), SLEEP_AFTER_MS)
    }
    const events = ['pointermove', 'pointerdown', 'keydown', 'scroll', 'touchstart'] as const
    for (const ev of events) window.addEventListener(ev, reset, { passive: true })
    return () => {
      window.clearTimeout(timer)
      for (const ev of events) window.removeEventListener(ev, reset)
    }
  }, [visible, hidden, sleeping, waking])

  useEffect(() => () => {
    if (wakeTimer.current !== null) window.clearTimeout(wakeTimer.current)
  }, [])

  function handleActivate() {
    if (waking) return
    if (sleeping) {
      setSleeping(false)
      setWaking(true)
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduced) {
        setWaking(false)
        onOpen()
      } else {
        wakeTimer.current = window.setTimeout(() => {
          setWaking(false)
          onOpen()
        }, WAKE_ANIM_MS)
      }
      return
    }
    onOpen()
  }

  if (!visible || hidden) return null

  const is3d = theme === 'auric' || theme === 'obsidian'

  return (
    <div
      className={`robot-dock${hovered ? ' is-hovered' : ''}`}
      data-robot-theme={theme}
      data-sleeping={sleeping}
      data-waking={waking}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      {sleeping && (
        <span className="robot-dock-zzz" aria-hidden="true">
          <span>Z</span>
          <span>z</span>
          <span>z</span>
        </span>
      )}
      <span className="robot-dock-bubble" aria-hidden="true">
        {waking ? 'Awake! Ready!' : sleeping ? 'Zzz… tap me!' : 'Ask me!'}
      </span>
      <div className="robot-dock-stage">
        {is3d ? (
          <AuricRobot3D
            finish={theme === 'obsidian' ? 'obsidian' : 'pearl'}
            miniPet
            sleeping={sleeping}
            waking={waking}
            waving={hovered && !sleeping}
            assistantState="idle"
            look={{ x: 0, y: 0, tilt: 0 }}
            onOpen={handleActivate}
          />
        ) : (
          <button
            type="button"
            className="robot-dock-svg-btn"
            aria-label={sleeping ? 'Wake up Rishe’s robot assistant' : 'Open Rishe’s robot assistant'}
            onClick={handleActivate}
          >
            <svg className="robot-art" viewBox="0 0 360 370" fill="none" aria-hidden="true">
              {theme === 'iron' ? (
                <IronRobot />
              ) : theme === 'dark' ? (
                <g className="robot-float">
                  <path d="M122 192q13-17 53-19 44 0 62 20l-5 48q-7 29-56 38-49-9-56-38Z" fill="#b7cfdd" stroke="#708da1" strokeWidth="2.5" />
                  <path d="M133 204q42-15 85 0l-5 33q-9 19-38 25-29-6-39-25Z" fill="#102436" stroke="#7697a7" strokeWidth="2" />
                  <g className="robot-head">
                    <path d="M173 72 181 43" stroke="#839eaf" strokeWidth="5" strokeLinecap="round" />
                    <circle className="robot-antenna" cx="182" cy="39" r="7" fill="#66e5d0" />
                    <path d="M100 115q0-44 75-48 74 4 76 48l-4 28q-7 35-72 40-62-4-73-39Z" fill="#b7cfdd" stroke="#7290a5" strokeWidth="2.5" />
                    <path d="M108 119q1-18 25-23 42-8 84 0 23 5 25 23l-3 19q-5 19-28 21-36 5-72 0-25-2-29-22Z" fill="#102436" stroke="#4a6c82" strokeWidth="3" />
                    <RobotBlinkEyes fill="#75f8e3">
                      <rect x="132" y="117" width="21" height="12" rx="6" />
                      <rect x="196" y="117" width="21" height="12" rx="6" />
                    </RobotBlinkEyes>
                    <path d="M163 142q12 7 24 0" stroke="#66e5d0" strokeWidth="2.5" strokeLinecap="round" />
                  </g>
                </g>
              ) : (
                <RobotVariant theme={theme} />
              )}
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}
