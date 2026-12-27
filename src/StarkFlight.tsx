import { useEffect, useRef, useState } from 'react'
import type { FlightHud, FlightInput } from './flightScene'
import './starkFlight.css'

const initialHud: FlightHud = { gate: 0, armor: 100, energy: 100, time: 0, combo: 0, altitude: 11, result: 'flying' }
const formatTime = (seconds: number) => `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`
type Scene = ReturnType<typeof import('./flightScene')['createFlightScene']>

export function StarkFlight({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const reticle = useRef<HTMLDivElement>(null)
  const scene = useRef<Scene | null>(null)
  const input = useRef<FlightInput>({ keys: new Set(), aimX: 0, aimY: 0, fire: false })
  const phaseRef = useRef<'loading' | 'ready' | 'flying' | 'won' | 'lost' | 'error'>('loading')
  const [phase, setPhase] = useState(phaseRef.current)
  const [hud, setHud] = useState(initialHud)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  const changePhase = (p: typeof phaseRef.current) => { phaseRef.current = p; setPhase(p) }

  useEffect(() => {
    const el = dialog.current!
    const prior = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    el.showModal()
    let cancelled = false
    import('./flightScene').then(({ createFlightScene }) => {
      if (cancelled || !canvas.current) return
      scene.current = createFlightScene(canvas.current, input.current, next => {
        setHud(next)
        if (next.result !== 'flying') {
          input.current.keys.clear(); input.current.fire = false
          changePhase(next.result)
        }
      })
      changePhase('ready')
    }).catch(() => { if (!cancelled) changePhase('error') })
    const keydown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase()
      if (key === 'escape') { e.preventDefault(); closeRef.current(); return }
      if (phaseRef.current !== 'flying') return
      if (['w','a','s','d',' ','arrowup','arrowdown','arrowleft','arrowright'].includes(key)) {
        e.preventDefault()
        const mapped: Record<string,string> = { arrowup:'w', arrowdown:'s', arrowleft:'a', arrowright:'d' }
        input.current.keys.add(mapped[key] || key)
      }
    }
    const keyup = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase()
      const mapped: Record<string,string> = { arrowup:'w', arrowdown:'s', arrowleft:'a', arrowright:'d' }
      input.current.keys.delete(mapped[key] || key)
    }
    const release = () => { input.current.keys.clear(); input.current.fire = false; input.current.aimX = 0; input.current.aimY = 0 }
    const pointerup = () => { input.current.fire = false }
    window.addEventListener('keydown', keydown)
    window.addEventListener('keyup', keyup)
    window.addEventListener('blur', release)
    window.addEventListener('pointerup', pointerup)
    window.addEventListener('pointercancel', release)
    return () => {
      cancelled = true; scene.current?.dispose(); scene.current = null
      release()
      window.removeEventListener('keydown', keydown); window.removeEventListener('keyup', keyup)
      window.removeEventListener('blur', release); window.removeEventListener('pointerup', pointerup)
      window.removeEventListener('pointercancel', release)
      el.close(); document.body.style.overflow = overflow; prior?.focus()
    }
  }, [])

  const launch = () => {
    input.current.keys.clear(); input.current.fire = false; input.current.aimX = 0; input.current.aimY = 0
    setHud(initialHud); changePhase('flying'); scene.current?.start()
    dialog.current?.focus()
  }
  const touchKey = (key: string, active: boolean) => {
    if (active) input.current.keys.add(key)
    else input.current.keys.delete(key)
  }
  const touchButton = (key: string, label: string) => (
    <button key={key} type="button"
      onPointerDown={e => { e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId); touchKey(key, true) }}
      onPointerUp={e => { e.stopPropagation(); touchKey(key, false) }}
      onPointerCancel={() => touchKey(key, false)} onLostPointerCapture={() => touchKey(key, false)}>{label}</button>
  )

  return (
    <dialog ref={dialog} className="stark-dialog" aria-label="Stark Flight Simulator" tabIndex={-1}
      onCancel={e => { e.preventDefault(); onClose() }}
      onPointerMove={e => {
        if (phase !== 'flying' || e.pointerType === 'touch') return
        const r = e.currentTarget.getBoundingClientRect()
        input.current.aimX = Math.max(-1, Math.min(1, (e.clientX-r.left)/r.width*2-1))
        input.current.aimY = Math.max(-1, Math.min(1, (e.clientY-r.top)/r.height*2-1))
        if (reticle.current) {
          reticle.current.style.left = `${(input.current.aimX + 1) * 50}%`
          reticle.current.style.top = `${(input.current.aimY + 1) * 50}%`
        }
      }}
      onPointerDown={e => {
        if (phase !== 'flying' || (e.target as HTMLElement).closest('button')) return
        input.current.fire = true; scene.current?.fire()
      }}>
      <canvas ref={canvas} className="stark-canvas" aria-hidden="true" />
      <div className="stark-vignette" aria-hidden="true" />
      <header className="stark-hud">
        <div><span className="stark-kicker">FLIGHT SYSTEM / 01</span><strong>STARK FLIGHT</strong></div>
        <div className="stark-stats">
          <span>ALT <b>{hud.altitude}%</b></span><span>ARMOR <b>{hud.armor}%</b></span>
          <span>ENERGY <b>{hud.energy}%</b></span><span>TIME <b>{formatTime(hud.time)}</b></span>
          <span>COMBO <b>x{hud.combo}</b></span>
        </div>
        <button className="stark-exit" type="button" onClick={onClose} aria-label="Exit game">✕ <span>EXIT</span></button>
      </header>
      {phase === 'flying' && <>
        <div ref={reticle} className="stark-reticle" aria-hidden="true">⌖</div>
        <div className="stark-objective"><span className="stark-kicker">MISSION OBJECTIVE</span><strong>Energy gates {hud.gate} / 5</strong>
          <div className="stark-gate-bars">{Array.from({length:5}, (_,i) => <i key={i} className={i < hud.gate ? 'active' : ''} />)}</div>
        </div>
        <div className="stark-touch">
          <div>{touchButton('a','←')}{touchButton('w','↑')}{touchButton('s','↓')}{touchButton('d','→')}</div>
          <div>{touchButton(' ','Boost')}
            <button type="button" onPointerDown={e => { e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId); input.current.fire = true; scene.current?.fire() }}
              onPointerUp={() => { input.current.fire = false }} onPointerCancel={() => { input.current.fire = false }}>Fire</button>
          </div>
        </div>
      </>}
      {(phase === 'ready' || phase === 'won' || phase === 'lost' || phase === 'loading' || phase === 'error') &&
        <section className="stark-brief">
          <span className="stark-kicker">{phase === 'ready' ? 'MISSION 01 / NIGHT CITY' : phase === 'won' ? 'MISSION COMPLETE' : phase === 'lost' ? 'SUIT OFFLINE' : 'FLIGHT SYSTEM'}</span>
          <h2>{phase === 'ready' ? 'Stark Flight Simulator' : phase === 'won' ? 'Flight successful' : phase === 'lost' ? 'Flight interrupted' : phase === 'loading' ? 'Preparing suit…' : 'WebGL unavailable'}</h2>
          <p>{phase === 'ready' ? 'Fly through five energy gates. Dodge training drones or disable them with your repulsors.' : phase === 'won' || phase === 'lost' ? `Gates ${hud.gate}/5 · Flight time ${formatTime(hud.time)} · Armor ${hud.armor}%` : phase === 'error' ? 'This game needs WebGL. Enable hardware acceleration or try another browser.' : 'Initializing the city and flight systems.'}</p>
          {(phase === 'ready' || phase === 'won' || phase === 'lost') && <button className="stark-launch" type="button" onClick={launch}>{phase === 'ready' ? 'Launch mission' : 'Fly again'} <span>↗</span></button>}
        </section>}
      <footer className="stark-controls">
        <span><b>W A S D</b> Move</span><span><b>SPACE</b> Boost</span><span><b>MOUSE</b> Aim</span><span><b>CLICK</b> Fire</span><span><b>ESC</b> Exit</span>
      </footer>
    </dialog>
  )
}
