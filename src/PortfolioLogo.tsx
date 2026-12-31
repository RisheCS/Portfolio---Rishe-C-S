import { useEffect, useRef, useState } from 'react'
import type { Theme } from './themes'
import type { LogoEngine } from './logoMechanism'

export function PortfolioLogo({ theme }: { theme: Theme }) {
  const host = useRef<HTMLSpanElement>(null)
  const engine = useRef<LogoEngine | null>(null)
  const robot = useRef(false)
  const initialTheme = useRef(theme)
  const [ready, setReady] = useState(false)
  const [robotMode, setRobotMode] = useState(false)
  const [transitioning, setTransitioning] = useState(false)
  const transitionTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    let disposed = false
    void import('./logoMechanism').then(({ createLogoEngine }) => {
      if (disposed || !host.current) return
      try {
        engine.current = createLogoEngine(host.current, initialTheme.current)
        engine.current.setRobot(robot.current, true)
        setReady(true)
      } catch { /* Keep the vector logo when WebGL is unavailable. */ }
    }).catch(() => {})
    return () => {
      disposed = true
      engine.current?.dispose()
      window.clearTimeout(transitionTimer.current)
      engine.current = null
      setReady(false)
    }
  }, [])

  useEffect(() => { engine.current?.setTheme(theme) }, [theme, ready])

  function toggle() {
    if (!engine.current || engine.current.busy()) return
    robot.current = !robot.current
    setRobotMode(robot.current)
    setTransitioning(true)
    window.clearTimeout(transitionTimer.current)
    transitionTimer.current = window.setTimeout(() => {
      setTransitioning(false)
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1350)
    engine.current.setRobot(robot.current)
  }

  return (
    <button type="button" className={`logo-button${robotMode ? ' robot-mode' : ''}${transitioning ? ` transitioning${robotMode ? ' to-robot' : ' to-portrait'}` : ''}`} aria-label={robotMode ? 'Transform robot back into portrait' : 'Transform portrait into robot'}
      aria-pressed={robotMode}
      onPointerEnter={event => { if (event.pointerType === 'mouse') toggle() }}
      onClick={event => { if (event.detail === 0 || window.matchMedia('(hover: none)').matches) toggle() }}>
      <span className="logo-canvas" ref={host} aria-hidden="true" />
      <span className="logo-portrait-unit" aria-hidden="true">
        <img className="logo-portrait" src={`${import.meta.env.BASE_URL}rishe-portrait.png`} alt="" />
      </span>
      {transitioning && <span key={robotMode ? 'robot' : 'portrait'} className="logo-blackhole" aria-hidden="true" />}
    </button>
  )
}
