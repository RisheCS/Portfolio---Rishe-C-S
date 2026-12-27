import { useRef, useState, type PointerEvent } from 'react'
import { RobotVariant } from './RobotVariant'
import { IronRobot } from './IronRobot'
import type { Theme } from './themes'
import type { AssistantState } from './assistant/types'

type RobotMode = 'idle' | 'wave'

export function RobotCompanion({ theme, assistantState, onOpen }: { theme: Theme; assistantState: AssistantState; onOpen: () => void }) {
  const stage = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<RobotMode>('idle')

  function enter(event: PointerEvent<SVGPathElement>) {
    if (event.pointerType === 'touch') return
    setMode('wave')
  }

  function move(event: PointerEvent<SVGPathElement>) {
    if (event.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = stage.current
    if (!el) return
    const bounds = el.getBoundingClientRect()
    const dx = Math.max(-1, Math.min(1, (event.clientX - bounds.left - bounds.width / 2) / Math.max(300, bounds.width)))
    const dy = Math.max(-1, Math.min(1, (event.clientY - bounds.top - bounds.height / 2) / Math.max(300, bounds.height)))
    el.style.setProperty('--look-x', `${dx * 6}px`)
    el.style.setProperty('--look-y', `${dy * 5}px`)
    el.style.setProperty('--head-tilt', `${dx * 7}deg`)
  }

  function leave() {
    setMode('idle')
    stage.current?.style.removeProperty('--look-x')
    stage.current?.style.removeProperty('--look-y')
    stage.current?.style.removeProperty('--head-tilt')
  }

  return <div ref={stage} data-robot-theme={theme} data-assistant-state={assistantState} className={`robot-stage mode-${mode}`}>
    <div className="robot-scene" aria-hidden="true">
      <span className="robot-greeting">Hello!</span>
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
              <g className="robot-eyes" fill="#75f8e3">
                <g filter="url(#robot-eye-glow)" opacity=".8"><rect x="132" y="117" width="21" height="12" rx="6" /><rect x="196" y="117" width="21" height="12" rx="6" /></g>
                <rect x="132" y="117" width="21" height="12" rx="6" /><rect x="196" y="117" width="21" height="12" rx="6" />
              </g>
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
    </div>
    <button className="robot-assistant-trigger" type="button" onClick={onOpen}>
      <span className="assistant-status-dot" /> Ask Rishe’s robot
    </button>
  </div>
}
