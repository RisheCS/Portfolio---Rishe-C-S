import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icons'
import { themes, type Theme } from './themes'

export function ThemePicker({ theme, onChange }: { theme: Theme; onChange: (theme: Theme, origin: DOMRect) => void }) {
  const [open, setOpen] = useState(false)
  const container = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => {
      if (!container.current?.contains(event.target as Node)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpen(false); trigger.current?.focus() }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return <div className="theme-picker" ref={container} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false)
  }}>
    <button ref={trigger} className="theme-toggle" type="button" aria-label="Choose color theme" aria-expanded={open} aria-controls="theme-options" title="Choose color theme" onClick={() => setOpen(!open)}>
      <span className="theme-icon" key={theme}><Icon name="palette" size={20} /></span>
    </button>
    {open && <div id="theme-options" className="theme-options" aria-label="Color themes">
      <p>Color theme</p>
      {themes.filter(option => option.id === 'auric' || option.id === 'obsidian').map(option => {
        const swatches: Record<string, string> = {
          auric: 'conic-gradient(from -45deg, #f7f8fc 0 120deg, #0a0b10 120deg 240deg, #f5be4f 240deg 360deg)',
          obsidian: 'conic-gradient(from -45deg, #121318 0 120deg, #f7f5f0 120deg 240deg, #d49018 240deg 360deg)',
        }
        const swatch = swatches[option.id] ?? `conic-gradient(from -45deg, ${option.color} 0 180deg, ${option.background} 180deg 360deg)`
        return <button type="button" key={option.id} aria-pressed={theme === option.id} onClick={() => {
          setOpen(false)
          trigger.current?.focus()
          if (option.id !== theme && trigger.current) onChange(option.id, trigger.current.getBoundingClientRect())
        }}>
          <span className="theme-swatch" style={{ background: swatch, borderColor: 'var(--line)' }} />
          <span>{option.name}</span>
          {theme === option.id && <Icon name="check" size={17} />}
        </button>
      })}
    </div>}
  </div>
}
