import { themes, type Theme } from './themes'
export type { Theme } from './themes'

let activeTransition: ViewTransition | undefined
let fallbackLayer: HTMLDivElement | undefined
let wave: HTMLDivElement | undefined
let generation = 0

export function transitionTheme(next: Theme, origin: DOMRect, apply: () => void) {
  const root = document.documentElement
  const id = ++generation
  activeTransition?.skipTransition()
  activeTransition = undefined
  fallbackLayer?.remove()
  fallbackLayer = undefined
  wave?.remove()
  wave = undefined

  const clear = () => {
    if (id !== generation) return
    root.classList.remove('theme-transitioning')
    root.style.removeProperty('--theme-x')
    root.style.removeProperty('--theme-y')
    root.style.removeProperty('--theme-radius')
    root.style.removeProperty('--next-theme-accent')
    wave?.remove()
    wave = undefined
    activeTransition = undefined
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    apply()
    clear()
    return
  }

  const x = origin.left + origin.width / 2
  const y = origin.top + origin.height / 2
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 24
  root.style.setProperty('--theme-x', `${x}px`)
  root.style.setProperty('--theme-y', `${y}px`)
  root.style.setProperty('--theme-radius', `${radius}px`)
  root.style.setProperty('--next-theme-accent', themes.find(theme => theme.id === next)!.color)
  root.classList.add('theme-transitioning')

  if (document.startViewTransition) {
    try {
      wave = document.createElement('div')
      wave.className = 'theme-wave'
      wave.setAttribute('aria-hidden', 'true')
      document.body.appendChild(wave)
      const transition = document.startViewTransition(() => { if (id === generation) apply() })
      activeTransition = transition
      // A skipped transition can reject ready. Its update still runs.
      void transition.ready.catch(() => {})
      void transition.finished.then(clear, clear)
      return
    } catch {
      wave?.remove()
      wave = undefined
      // Use the overlay below when the browser cannot start a view transition.
    }
  }

  const layer = document.createElement('div')
  layer.className = 'theme-wipe-fallback'
  layer.setAttribute('aria-hidden', 'true')
  layer.style.background = themes.find(theme => theme.id === next)!.background
  document.body.appendChild(layer)
  fallbackLayer = layer
  const circle = (size: number) => `circle(${size}px at ${x}px ${y}px)`
  const expand = layer.animate([{ clipPath: circle(0) }, { clipPath: circle(radius) }], {
    duration: 700, easing: 'cubic-bezier(.22,.7,.15,1)', fill: 'forwards',
  })
  void expand.finished.then(() => {
    if (id !== generation) return
    apply()
    return layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 230, fill: 'forwards' }).finished
  }).catch(() => {
    if (id === generation) apply()
  }).finally(() => {
    layer.remove()
    if (id === generation) fallbackLayer = undefined
    clear()
  })
}
