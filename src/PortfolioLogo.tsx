import { useEffect, useRef, useState } from 'react'
import type { Theme } from './themes'
import type { LogoEngine } from './logoMechanism'

export function PortfolioLogo({ theme }: { theme: Theme }) {
  const host = useRef<HTMLSpanElement>(null)
  const engine = useRef<LogoEngine | null>(null)
  const robot = useRef(false)
  const initialTheme = useRef(theme)
  const [ready, setReady] = useState(false)
  const [transformed, setTransformed] = useState(false)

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
      engine.current = null
      setReady(false)
    }
  }, [])

  useEffect(() => { engine.current?.setTheme(theme) }, [theme, ready])

  function toggle() {
    if (!engine.current || engine.current.busy()) return
    robot.current = !robot.current
    setTransformed(robot.current)
    engine.current.setRobot(robot.current)
  }

  return (
    <button type="button" className="logo-button" aria-label={transformed ? 'Transform robot back into portrait' : 'Transform portrait into robot'}
      aria-pressed={transformed}
      onPointerEnter={event => { if (event.pointerType === 'mouse') toggle() }}
      onClick={event => { if (event.detail === 0 || window.matchMedia('(hover: none)').matches) toggle() }}>
      <span className="logo-canvas" ref={host} aria-hidden="true" />
      <img className={`logo-portrait${transformed ? ' transformed' : ''}`} src={`${import.meta.env.BASE_URL}rishe-portrait.png`} alt="" aria-hidden="true" />
    </button>
  )
}
