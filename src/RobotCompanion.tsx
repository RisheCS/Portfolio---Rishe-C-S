import { RobotBlinkEyes } from './RobotBlinkEyes'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { RobotVariant } from './RobotVariant'
import { IronRobot } from './IronRobot'
import { AuricRobot3D } from './AuricRobot3D'
import type { Theme } from './themes'
import type { AssistantState } from './assistant/types'

type RobotMode = 'idle' | 'wave'

export function RobotCompanion({ theme, assistantState, assistantOpen = false, skipFlight = false, onOpen }: { theme: Theme; assistantState: AssistantState; assistantOpen?: boolean; skipFlight?: boolean; onOpen: () => void }) {
  const stage = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<RobotMode>('idle')
  const [look, setLook] = useState({ x: 0, y: 0, tilt: 0 })
  const flightDirRef = useRef({ dx: -1, dy: 0 })

  useEffect(() => {
    const scene = stage.current?.querySelector<HTMLElement>('.robot-scene')
    if (!scene) return
    let frame = 0
    let dirRaf = 0

    if (assistantOpen && !skipFlight) {
      const origin = scene.getBoundingClientRect()
      frame = requestAnimationFrame(() => {
        const panel = document.querySelector<HTMLElement>('.assistant-panel')
        if (!panel) return
        const destination = panel.getBoundingClientRect()
        const width = origin.width
        const height = origin.height
        const fromX = origin.left
        const fromY = origin.top
        // Fly the hero robot completely behind the popup so the Lottie peek
        // becomes the only robot visible once the arrival finishes.
        const toX = destination.left + 18
        const toY = destination.top + 12
        scene.style.position = 'fixed'
        scene.style.left = `${fromX}px`
        scene.style.top = `${fromY}px`
        scene.style.width = `${width}px`
        scene.style.height = `${height}px`
        scene.style.transformOrigin = 'top left'
        scene.style.zIndex = '49'
        scene.style.pointerEvents = 'none'

        // Exact green-line loop path: left-down across hero -> loop up-left over title -> down past buttons -> wide sweep right -> up into chatbot
        const spanX = Math.max(320, fromX - Math.max(36, innerWidth * 0.06))
        const leftEdge = Math.max(24, fromX - spanX)
        const pts = [
          { x: fromX, y: fromY },
          { x: fromX - spanX * 0.42, y: fromY + 70 },
          { x: leftEdge + spanX * 0.14, y: Math.max(28, fromY - 65) },
          { x: leftEdge, y: fromY + 115 },
          { x: fromX - spanX * 0.38, y: Math.min(innerHeight - height * 0.55, toY + 150) },
          { x: toX, y: toY },
        ]
        // Catmull-Rom spline sampling
        const sample = (t: number) => {
          const segs = pts.length - 1
          const scaled = Math.max(0, Math.min(segs - 0.0001, t * segs))
          const i = Math.floor(scaled)
          const u = scaled - i
          const p0 = pts[Math.max(0, i - 1)]
          const p1 = pts[i]
          const p2 = pts[Math.min(segs, i + 1)]
          const p3 = pts[Math.min(segs, i + 2)]
          const u2 = u * u, u3 = u2 * u
          const interp = (a: number, b: number, c: number, d: number) =>
            0.5 * ((2 * b) + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3)
          return { x: interp(p0.x, p1.x, p2.x, p3.x), y: interp(p0.y, p1.y, p2.y, p3.y) }
        }
        const ease = (t: number) => t * t * (3 - 2 * t)

        const STEPS = 64
        const frames = Array.from({ length: STEPS + 1 }, (_, i) => {
          const u = ease(i / STEPS)
          const pos = sample(u)
          return { transform: `translate(${pos.x - fromX}px, ${pos.y - fromY}px) scale(${0.78 - u * 0.34})` }
        })
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
          scene.style.transform = frames.at(-1)!.transform
        } else {
          const duration = 3800
          scene.animate(frames, { duration, easing: 'linear', fill: 'forwards' })
          const start = performance.now()
          const updateDir = (now: number) => {
            const p = ease(Math.min(1, (now - start) / duration))
            const a = sample(Math.max(0, p - 0.015))
            const b = sample(Math.min(1, p + 0.015))
            const dx = b.x - a.x
            const dy = b.y - a.y
            const len = Math.hypot(dx, dy) || 1
            flightDirRef.current = { dx: dx / len, dy: dy / len }
            if (now - start < duration) dirRaf = requestAnimationFrame(updateDir)
          }
          dirRaf = requestAnimationFrame(updateDir)
        }
      })
    } else if (scene.style.position === 'fixed') {
      scene.getAnimations().forEach(animation => animation.cancel())
      scene.style.cssText = ''
    }
    return () => {
      cancelAnimationFrame(frame)
      cancelAnimationFrame(dirRaf)
    }
  }, [assistantOpen, skipFlight])

  function enter(event: PointerEvent<Element>) {
    if (event.pointerType === 'touch') return
    setMode('wave')
  }

  function move(event: PointerEvent<Element>) {
    if (event.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = stage.current
    if (!el) return
    const bounds = el.getBoundingClientRect()
    const dx = Math.max(-1, Math.min(1, (event.clientX - bounds.left - bounds.width / 2) / Math.max(300, bounds.width)))
    const dy = Math.max(-1, Math.min(1, (event.clientY - bounds.top - bounds.height / 2) / Math.max(300, bounds.height)))
    el.style.setProperty('--look-x', `${dx * 6}px`)
    el.style.setProperty('--look-y', `${dy * 5}px`)
    el.style.setProperty('--head-tilt', `${dx * 7}deg`)
    setLook({ x: dx, y: dy, tilt: dx * 7 })
  }

  function leave() {
    setMode('idle')
    stage.current?.style.removeProperty('--look-x')
    stage.current?.style.removeProperty('--look-y')
    stage.current?.style.removeProperty('--head-tilt')
    setLook({ x: 0, y: 0, tilt: 0 })
  }

  const is3dRobot = theme === 'auric' || theme === 'obsidian'

  return <div ref={stage} data-robot-theme={theme} data-assistant-state={assistantState} data-assistant-open={assistantOpen} className={`robot-stage mode-${mode}`}>
    <div
      className="robot-scene"
      aria-hidden={!is3dRobot ? true : undefined}
      onPointerEnter={is3dRobot ? enter : undefined}
      onPointerMove={is3dRobot ? move : undefined}
      onPointerLeave={is3dRobot ? leave : undefined}
      onPointerCancel={is3dRobot ? leave : undefined}
    >
      <span className="robot-greeting">Hello!</span>
      {is3dRobot ? (
        <AuricRobot3D
          finish={theme === 'obsidian' ? 'obsidian' : 'pearl'}
          flying={assistantOpen && !skipFlight}
          flightDirRef={flightDirRef}
          waving={mode === 'wave'}
          assistantState={assistantState}
          look={look}
          onOpen={onOpen}
        />
      ) : (
      <svg className="robot-art" viewBox="0 0 360 370" fill="none">
        <defs>
          <linearGradient id="robot-shell" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#f1fbff" /><stop offset=".42" stopColor="#b7cfdd" /><stop offset=".78" stopColor="#6d8ca3" /><stop offset="1" stopColor="#425c76" />
          </linearGradient>
          <linearGradient id="robot-side" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#7896ad" /><stop offset="1" stopColor="#273d55" />
          </linearGradient>
          <linearGradient id="robot-glass" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#294c61" /><stop offset=".42" stopColor="#102436" /><stop offset="1" stopColor="#07131e" />
          </linearGradient>
          <radialGradient id="robot-ground"><stop stopColor="#66e5d0" stopOpacity=".38" /><stop offset="1" stopColor="#66e5d0" stopOpacity="0" /></radialGradient>
          <linearGradient id="robot-flame" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#83fff0" /><stop offset=".38" stopColor="#39baff" /><stop offset=".72" stopColor="#ffb34f" /><stop offset="1" stopColor="#ff7438" stopOpacity=".25" />
          </linearGradient>
          <radialGradient id="robot-flame-glow"><stop stopColor="#42cfff" stopOpacity=".65" /><stop offset="1" stopColor="#42cfff" stopOpacity="0" /></radialGradient>
          <filter id="robot-eye-glow" x="-60%" y="-100%" width="220%" height="300%"><feGaussianBlur stdDeviation="3" /></filter>
        </defs>
        {theme === 'dark' ? <>
        <g className="robot-ground">
          <ellipse cx="176" cy="339" rx="107" ry="19" fill="url(#robot-ground)" />
          <ellipse cx="176" cy="339" rx="73" ry="8" stroke="#66e5d0" strokeOpacity=".45" />
          <ellipse cx="176" cy="339" rx="91" ry="13" stroke="#66e5d0" strokeOpacity=".18" strokeDasharray="4 6" />
        </g>
        <g className="robot-float">
          <g className="robot-thruster">
            <ellipse cx="176" cy="318" rx="25" ry="25" fill="url(#robot-flame-glow)" />
            <path d="M158 300q-2 13 9 23l9 17 7-15q15-12 11-25Z" fill="url(#robot-flame)" />
            <path className="robot-flame-core" d="M165 302q-1 12 8 20l3 10 5-13q7-9 6-17Z" fill="#9dfff1" />
            <path className="robot-flame-core" d="M171 302q-2 9 5 18 6-10 5-18Z" fill="#f0fff9" />
          </g>
          <g transform="translate(350 0) scale(-1 1)">
            <g className="robot-wave-arm">
              <circle cx="108" cy="199" r="17" fill="url(#robot-side)" stroke="#90adbc" strokeWidth="2" />
              <path d="M105 191q-15 3-25 27l14 13q17-7 24-25Z" fill="url(#robot-shell)" stroke="#637e94" strokeWidth="2" />
              <g className="robot-wave-forearm">
                <circle cx="87" cy="225" r="11" fill="url(#robot-side)" stroke="#93b4c2" strokeWidth="2" />
                <path d="M77 223q-9 17-6 33l18 8q11-15 9-34Z" fill="url(#robot-shell)" stroke="#607e95" strokeWidth="2" />
                <path className="robot-hand-rest" d="M73 255q-4 7 1 17l8 8q5 2 7-2l-5-8q9 6 12 0 1-6-8-13Z" fill="url(#robot-shell)" stroke="#607e95" strokeWidth="2" />
                <g className="robot-hand-open" fill="url(#robot-shell)" stroke="#66839a" strokeWidth="1.7" strokeLinejoin="round">
                  <path d="M73 254q-5 7-2 16l3 12q2 4 5 1l-1-12 4 16q3 3 5 0l-2-16 5 13q3 3 5-1l-3-15 4 6q4 3 5-1l-5-13q-4-7-10-7Z" />
                </g>
              </g>
            </g>
          </g>
          <g className="robot-rest-arm">
            <circle cx="108" cy="199" r="17" fill="url(#robot-side)" stroke="#90adbc" strokeWidth="2" />
            <path d="M105 191q-15 3-25 27l14 13q17-7 24-25Z" fill="url(#robot-shell)" stroke="#637e94" strokeWidth="2" />
            <circle cx="87" cy="225" r="11" fill="url(#robot-side)" stroke="#93b4c2" strokeWidth="2" />
            <path d="M77 223q-9 17-6 33l18 8q11-15 9-34Z" fill="url(#robot-shell)" stroke="#607e95" strokeWidth="2" />
            <path d="M73 255q-4 7 1 17l8 8q5 2 7-2l-5-8q9 6 12 0 1-6-8-13Z" fill="url(#robot-shell)" stroke="#607e95" strokeWidth="2" />
          </g>
          <path d="M138 252q-8 25 12 40l26 12 29-13q19-16 11-39Z" fill="url(#robot-side)" stroke="#405c72" strokeWidth="2" />
          <path d="m154 289 22 10 22-11-5 15-17 8-17-8Z" fill="#29475b" stroke="#78a2b4" />
          <path d="M122 192q13-17 53-19 44 0 62 20l-5 48q-7 29-56 38-49-9-56-38Z" fill="url(#robot-shell)" stroke="#708da1" strokeWidth="2.5" />
          <path d="m125 195 13-8 12-3m75 11-13-8-12-3M135 244l13 12m67-12-13 12" fill="none" stroke="#d2e9f1" strokeWidth="2" strokeLinecap="round" />
          <path d="M133 204q42-15 85 0l-5 33q-9 19-38 25-29-6-39-25Z" fill="url(#robot-glass)" stroke="#7697a7" strokeWidth="2" />
          <path d="m162 229 9-9-9-9m26 0 9 9-9 9m-8-20-5 23" stroke="#66e5d0" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="143" cy="246" r="2.5" fill="#66e5d0" /><circle cx="207" cy="246" r="2.5" fill="#66e5d0" />
          <path d="M151 273l24 8 24-8m-38 14 14 6 14-6" fill="none" stroke="#66e5d0" strokeOpacity=".65" strokeWidth="2" strokeLinecap="round" />
          <path d="M152 174v-15h46v15q-22 12-46 0Z" fill="url(#robot-side)" stroke="#526e83" strokeWidth="2" />
          <g className="robot-head">
            <path d="M173 72 181 43" stroke="#839eaf" strokeWidth="5" strokeLinecap="round" />
            <circle className="robot-antenna" cx="182" cy="39" r="7" fill="#66e5d0" stroke="#a5fff0" strokeWidth="2" />
            <rect x="88" y="111" width="20" height="36" rx="9" fill="url(#robot-side)" stroke="#829eaf" strokeWidth="2" />
            <rect x="241" y="111" width="20" height="36" rx="9" fill="url(#robot-side)" stroke="#829eaf" strokeWidth="2" />
            <path d="M100 115q0-44 75-48 74 4 76 48l-4 28q-7 35-72 40-62-4-73-39Z" fill="url(#robot-shell)" stroke="#7290a5" strokeWidth="2.5" />
            <path d="M112 104q19-27 62-28 43 1 63 27" stroke="#fff" strokeOpacity=".65" strokeWidth="3" strokeLinecap="round" />
            <path d="M146 82l8-3m5 2 8-2m16 0 8 2m5-2 8 3M95 119v17m160-17v17" stroke="#49778a" strokeWidth="2" strokeLinecap="round" />
            <path d="M108 119q1-18 25-23 42-8 84 0 23 5 25 23l-3 19q-5 19-28 21-36 5-72 0-25-2-29-22Z" fill="url(#robot-glass)" stroke="#4a6c82" strokeWidth="3" />
            <path d="M119 110q20-13 47-12" stroke="#b9e8f5" strokeOpacity=".3" strokeWidth="3" strokeLinecap="round" />
            <g className="robot-eye-track">
              <RobotBlinkEyes fill="#75f8e3">
                <g filter="url(#robot-eye-glow)" opacity=".8"><rect x="132" y="117" width="21" height="12" rx="6" /><rect x="196" y="117" width="21" height="12" rx="6" /></g>
                <rect x="132" y="117" width="21" height="12" rx="6" /><rect x="196" y="117" width="21" height="12" rx="6" />
              </RobotBlinkEyes>
            </g>
            <path className="robot-mouth-rest" d="M163 142q12 7 24 0" stroke="#66e5d0" strokeWidth="2.5" strokeLinecap="round" />
            <g className="robot-speaking-mouth">
              <ellipse cx="175" cy="144" rx="10" ry="5" fill="#66e5d0" />
              <ellipse cx="175" cy="143" rx="6" ry="2" fill="#173e48" />
            </g>
          </g>
        </g>
        </> : theme === 'iron' ? <IronRobot /> : <RobotVariant theme={theme} />}
        <path
          className="robot-hit-area"
          d={mode === 'wave'
            ? 'M165 30h28l-7 37q62 4 73 44l4 43 26-19 30 8 4 39-27 34-23 23-31-14q-6 49-29 67l-34 21-37-14q-27-15-31-46l-28 29-23-6-9-24 16-50 27-28 4-15q-21-12-22-39l2-24 17-15q13-21 61-26Z'
            : 'M165 30h28l-7 37q62 4 73 44l4 43q-1 16-14 24l10 17q23 15 23 50l-3 28-22 6-17-31q-7 28-27 44l-34 21-37-14q-27-15-31-46l-28 29-23-6-9-24 16-50 27-28 4-15q-21-12-22-39l2-24 17-15q13-21 61-26Z'}
          fill="transparent"
          onPointerEnter={enter}
          onPointerMove={move}
          onPointerLeave={leave}
          onPointerCancel={leave}
          onClick={onOpen}
        />
      </svg>
      )}
    </div>
    <button className="robot-assistant-trigger" type="button" onClick={onOpen}>
      <span className="assistant-status-dot" /> Ask Rishe’s robot
    </button>
  </div>
}
